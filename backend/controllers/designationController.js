const { db } = require("../config/db");
const { checkModuleAccess } = require("../utils/moduleAccess");
const { logAudit } = require("../utils/auditLogger");

const authorize = async (req, res) => {
  if (!(await checkModuleAccess(req.user.tenant_id, "employee"))) {
    res.status(403).json({ success: false, message: "Employee module is not enabled or has expired." });
    return false;
  }
  const [rows] = await db.execute(
    `SELECT 1 FROM role_permissions rp
     INNER JOIN permissions p ON p.code = rp.permission_code
     WHERE rp.role_id = ? AND p.code = ? LIMIT 1`,
    [req.user.role_id, "people.manage"]
  );
  if (!rows.length || req.user.data_scope !== "ALL") {
    res.status(403).json({ success: false, message: "You do not have permission to manage designations." });
    return false;
  }
  return true;
};

const validId = value => /^\d+$/.test(String(value || "")) && Number(value) > 0;

const audit = async (req, action, id, oldValues, newValues) => {
  try {
    await logAudit({
      tenantId: req.user.tenant_id,
      userId: req.user.user_id,
      moduleCode: "employee",
      action,
      entityType: "designation",
      entityId: id,
      oldValues,
      newValues,
      ipAddress: req.ip
    });
  } catch (error) {
    console.error("Designation audit error:", error.message);
  }
};

const getDesignations = async (req, res) => {
  try {
    if (!(await authorize(req, res))) return;
    const tenantId = req.user.tenant_id;
    const search = String(req.query.search || "").trim();
    const departmentId = String(req.query.department_id || "").trim();
    const status = String(req.query.status || "").toUpperCase();

    if (status && !["ACTIVE", "INACTIVE"].includes(status))
      return res.status(400).json({ success: false, message: "Invalid status." });

    const conditions = ["g.tenant_id = ?"];
    const values = [tenantId];

    if (search) {
      conditions.push("(g.designation_name LIKE ? OR g.description LIKE ? OR d.department_name LIKE ?)");
      values.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    if (departmentId) {
      if (!validId(departmentId)) return res.status(400).json({ success: false, message: "Invalid department." });
      conditions.push("g.department_id = ?");
      values.push(departmentId);
    }
    if (status) {
      conditions.push("g.status = ?");
      values.push(status);
    }

    const [designations] = await db.execute(
      `SELECT g.id, g.department_id, g.designation_name, g.description, g.status,
        d.department_name,
        (SELECT COUNT(*) FROM employees e
         WHERE e.tenant_id = g.tenant_id AND e.designation_id = g.id) AS employee_count
       FROM designations g
       INNER JOIN departments d ON d.tenant_id = g.tenant_id AND d.id = g.department_id
       WHERE ${conditions.join(" AND ")}
       ORDER BY d.department_name, g.designation_name`,
      values
    );
    return res.json({ success: true, count: designations.length, designations });
  } catch (error) {
    console.error("Get designations error:", error);
    return res.status(500).json({ success: false, message: "Unable to load designations." });
  }
};

const getDepartmentOptions = async (req, res) => {
  try {
    if (!(await authorize(req, res))) return;
    const [departments] = await db.execute(
      `SELECT id, department_name FROM departments
       WHERE tenant_id = ? AND status = 'ACTIVE'
       ORDER BY department_name`,
      [req.user.tenant_id]
    );
    return res.json({ success: true, departments });
  } catch (error) {
    console.error("Designation department options error:", error);
    return res.status(500).json({ success: false, message: "Unable to load departments." });
  }
};

const createDesignation = async (req, res) => {
  try {
    if (!(await authorize(req, res))) return;
    const name = String(req.body.designation_name || "").trim();
    const departmentId = req.body.department_id;
    const description = String(req.body.description || "").trim() || null;

    if (!name || name.length > 100)
      return res.status(400).json({ success: false, message: "Designation name is required (maximum 100 characters)." });
    if (!validId(departmentId))
      return res.status(400).json({ success: false, message: "Select a valid department." });
    if (description && description.length > 5000)
      return res.status(400).json({ success: false, message: "Description is too long." });

    const [departments] = await db.execute(
      "SELECT id FROM departments WHERE tenant_id = ? AND id = ? AND status = 'ACTIVE'",
      [req.user.tenant_id, departmentId]
    );
    if (!departments.length)
      return res.status(400).json({ success: false, message: "Selected department is unavailable or inactive." });

    const [result] = await db.execute(
      `INSERT INTO designations (tenant_id, department_id, designation_name, description, status)
       VALUES (?, ?, ?, ?, 'ACTIVE')`,
      [req.user.tenant_id, departmentId, name, description]
    );
    await audit(req, "DESIGNATION_CREATED", result.insertId, null, {
      department_id: departmentId, designation_name: name, description, status: "ACTIVE"
    });
    return res.status(201).json({ success: true, message: "Designation created successfully." });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY")
      return res.status(409).json({ success: false, message: "This designation already exists in the selected department." });
    console.error("Create designation error:", error);
    return res.status(500).json({ success: false, message: "Unable to create designation." });
  }
};

const updateDesignation = async (req, res) => {
  try {
    if (!(await authorize(req, res))) return;
    if (!validId(req.params.id))
      return res.status(400).json({ success: false, message: "Invalid designation ID." });

    const name = String(req.body.designation_name || "").trim();
    const departmentId = req.body.department_id;
    const description = String(req.body.description || "").trim() || null;

    if (!name || name.length > 100)
      return res.status(400).json({ success: false, message: "Designation name is required (maximum 100 characters)." });
    if (!validId(departmentId))
      return res.status(400).json({ success: false, message: "Select a valid department." });
    if (description && description.length > 5000)
      return res.status(400).json({ success: false, message: "Description is too long." });

    const [existing] = await db.execute(
      "SELECT * FROM designations WHERE tenant_id = ? AND id = ?",
      [req.user.tenant_id, req.params.id]
    );
    if (!existing.length)
      return res.status(404).json({ success: false, message: "Designation not found." });

    const [departments] = await db.execute(
      "SELECT id FROM departments WHERE tenant_id = ? AND id = ? AND status = 'ACTIVE'",
      [req.user.tenant_id, departmentId]
    );
    if (!departments.length)
      return res.status(400).json({ success: false, message: "Selected department is unavailable or inactive." });

    await db.execute(
      `UPDATE designations SET department_id = ?, designation_name = ?, description = ?
       WHERE tenant_id = ? AND id = ?`,
      [departmentId, name, description, req.user.tenant_id, req.params.id]
    );
    await audit(req, "DESIGNATION_UPDATED", req.params.id, existing[0], {
      department_id: departmentId, designation_name: name, description
    });
    return res.json({ success: true, message: "Designation updated successfully." });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY")
      return res.status(409).json({ success: false, message: "This designation already exists in the selected department." });
    console.error("Update designation error:", error);
    return res.status(500).json({ success: false, message: "Unable to update designation." });
  }
};

const updateDesignationStatus = async (req, res) => {
  try {
    if (!(await authorize(req, res))) return;
    if (!validId(req.params.id))
      return res.status(400).json({ success: false, message: "Invalid designation ID." });

    const status = String(req.body.status || "").toUpperCase();
    if (!["ACTIVE", "INACTIVE"].includes(status))
      return res.status(400).json({ success: false, message: "Invalid status." });

    const [rows] = await db.execute(
      "SELECT * FROM designations WHERE tenant_id = ? AND id = ?",
      [req.user.tenant_id, req.params.id]
    );
    if (!rows.length)
      return res.status(404).json({ success: false, message: "Designation not found." });

    if (status === "INACTIVE") {
      const [assigned] = await db.execute(
        `SELECT COUNT(*) AS total FROM employees
         WHERE tenant_id = ? AND designation_id = ?
         AND employment_status IN ('ACTIVE','PROBATION')`,
        [req.user.tenant_id, req.params.id]
      );
      if (Number(assigned[0].total) > 0)
        return res.status(409).json({
          success: false,
          message: "This designation has active or probation employees. Reassign them before deactivating it."
        });
    }

    await db.execute(
      "UPDATE designations SET status = ? WHERE tenant_id = ? AND id = ?",
      [status, req.user.tenant_id, req.params.id]
    );
    await audit(req, status === "ACTIVE" ? "DESIGNATION_ACTIVATED" : "DESIGNATION_DEACTIVATED",
      req.params.id, rows[0], { status });
    return res.json({ success: true, message: `Designation ${status === "ACTIVE" ? "activated" : "deactivated"} successfully.` });
  } catch (error) {
    console.error("Update designation status error:", error);
    return res.status(500).json({ success: false, message: "Unable to update designation status." });
  }
};

module.exports = {
  getDesignations, getDepartmentOptions, createDesignation,
  updateDesignation, updateDesignationStatus
};
