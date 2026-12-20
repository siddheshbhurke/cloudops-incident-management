
import Incident from "../models/Incident.js";
import User from "../models/User.js";

const incidentFields = [
  "title",
  "description",
  "severity",
  "priority",
  "status",
  "category",
];

const isValidObjectId = (value) => /^[a-f\d]{24}$/i.test(value);

const incidentPopulation = (query) =>
  query
    .populate("createdBy", "name email role")
    .populate("assignedTo", "name email role")
    .populate("activity.performedBy", "name email role");


// POST /api/incidents
export const createIncident = async (req, res, next) => {
  try {
    const { title, description, severity, priority, category } = req.body;

    if (!title || !description) {
      return res.status(400).json({
        success: false,
        message: "Title and description are required",
      });
    }

    const incident = await Incident.create({
      title,
      description,
      severity,
      priority,
      category,
      createdBy: req.user._id,
      activity: [
        {
          action: "CREATED",
          description: "Incident was created",
          performedBy: req.user._id,
        },
      ],
    });

    await incident.populate([
      { path: "createdBy", select: "name email role" },
      { path: "assignedTo", select: "name email role" },
      { path: "activity.performedBy", select: "name email role" },
    ]);

    return res.status(201).json({
      success: true,
      message: "Incident created successfully",
      incident,
    });
  } catch (error) {
    next(error);
  }
};


// GET /api/incidents
export const getIncidents = async (req, res, next) => {
  try {
    const {
      search,
      status,
      severity,
      priority,
      category,
      assignedTo,
      page = 1,
      limit = 10,
    } = req.query;

    // Build database filters dynamically
    const filter = {};

    if (status) filter.status = status;
    if (severity) filter.severity = severity;
    if (priority) filter.priority = priority;
    if (category) filter.category = category;
    if (assignedTo) filter.assignedTo = assignedTo;

    // Search incident title and description
    if (search) {
      const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { title: { $regex: escapedSearch, $options: "i" } },
        { description: { $regex: escapedSearch, $options: "i" } },
      ];
    }

    // Pagination safeguards
    const currentPage = Math.max(1, parseInt(page, 10) || 1);
    const pageSize = Math.min(
      100,
      Math.max(1, parseInt(limit, 10) || 10)
    );

    const skip = (currentPage - 1) * pageSize;

    const [incidents, total] = await Promise.all([
      incidentPopulation(Incident.find(filter))
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageSize),

      Incident.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      incidents,
      pagination: {
        total,
        page: currentPage,
        limit: pageSize,
        totalPages: Math.ceil(total / pageSize),
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/incidents/:id
export const getIncidentById = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid incident ID",
      });
    }

    const incident = await incidentPopulation(
      Incident.findById(req.params.id)
    );

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found",
      });
    }

    return res.status(200).json({ success: true, incident });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/incidents/:id
export const updateIncident = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid incident ID" });
    }

    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      return res.status(404).json({ success: false, message: "Incident not found" });
    }

    const isAdmin = req.user.role === "Admin";
    const isAssignedEngineer =
      req.user.role === "Engineer" &&
      incident.assignedTo &&
      incident.assignedTo.toString() === req.user._id.toString();

    if (!isAdmin && !isAssignedEngineer) {
      return res.status(403).json({
        success: false,
        message: "Only an admin or the assigned engineer can update this incident",
      });
    }

    const previousStatus = incident.status;
    const changes = [];
    for (const field of incidentFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        if (field !== "status" && incident[field] !== req.body[field]) {
          changes.push(`${field} changed from "${incident[field]}" to "${req.body[field]}"`);
        }
        incident[field] = req.body[field];
      }
    }

    if (req.body.createdBy !== undefined || req.body.assignedTo !== undefined) {
      return res.status(400).json({
        success: false,
        message: "createdBy and assignedTo cannot be modified through this endpoint",
      });
    }

    const requestedStatus = req.body.status;

    if (requestedStatus === "Resolved" && previousStatus !== "Resolved") {
      incident.resolvedAt = new Date();
    } else if (
      requestedStatus &&
      ["Open", "In Progress"].includes(requestedStatus) &&
      ["Resolved", "Closed"].includes(previousStatus)
    ) {
      incident.resolvedAt = null;
    }

    if (requestedStatus && requestedStatus !== previousStatus) {
      changes.push(`status changed from "${previousStatus}" to "${requestedStatus}"`);
    }

    if (changes.length > 0) {
      incident.activity.push({
        action: "UPDATED",
        description: changes.join("; "),
        performedBy: req.user._id,
      });
    }

    await incident.save();
    const updatedIncident = await incidentPopulation(Incident.findById(incident._id));
    return res.status(200).json({
      success: true,
      message: changes.length ? "Incident updated successfully" : "No changes made",
      incident: updatedIncident,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/incidents/:id/assign
export const assignIncident = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid incident ID" });
    }

    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      return res.status(404).json({ success: false, message: "Incident not found" });
    }

    const { assignedTo } = req.body;
    if (assignedTo !== null && !isValidObjectId(assignedTo)) {
      return res.status(400).json({
        success: false,
        message: "assignedTo must be a valid engineer ID or null",
      });
    }

    let engineer = null;
    if (assignedTo !== null) {
      engineer = await User.findOne({ _id: assignedTo, role: "Engineer" });
      if (!engineer) {
        return res.status(400).json({
          success: false,
          message: "Assignment target must be an existing Engineer",
        });
      }
    }

    const previousAssignee = incident.assignedTo?.toString() || null;
    if (previousAssignee === assignedTo) {
      const unchangedIncident = await incidentPopulation(Incident.findById(incident._id));
      return res.status(200).json({
        success: true,
        message: "Incident assignment unchanged",
        incident: unchangedIncident,
      });
    }

    incident.assignedTo = engineer?._id || null;
    incident.activity.push({
      action: engineer ? "ASSIGNED" : "UNASSIGNED",
      description: engineer
        ? `Incident assigned to ${engineer.name}`
        : "Incident was unassigned",
      performedBy: req.user._id,
    });

    await incident.save();
    const assignedIncident = await incidentPopulation(Incident.findById(incident._id));
    return res.status(200).json({
      success: true,
      message: engineer ? "Incident assigned successfully" : "Incident unassigned successfully",
      incident: assignedIncident,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/incidents/:id
export const deleteIncident = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid incident ID" });
    }

    const incident = await Incident.findByIdAndDelete(req.params.id);
    if (!incident) {
      return res.status(404).json({ success: false, message: "Incident not found" });
    }

    return res.status(200).json({
      success: true,
      message: "Incident deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/incidents/stats
export const getIncidentStats = async (req, res, next) => {
  try {
    const [total, open, inProgress, resolved, critical, bySeverity, byStatus] =
      await Promise.all([
        Incident.countDocuments(),
        Incident.countDocuments({ status: "Open" }),
        Incident.countDocuments({ status: "In Progress" }),
        Incident.countDocuments({ status: "Resolved" }),
        Incident.countDocuments({ severity: "Critical" }),
        Incident.aggregate([
          { $group: { _id: "$severity", count: { $sum: 1 } } },
          { $sort: { _id: 1 } },
        ]),
        Incident.aggregate([
          { $group: { _id: "$status", count: { $sum: 1 } } },
          { $sort: { _id: 1 } },
        ]),
      ]);

    return res.status(200).json({
      success: true,
      stats: {
        total,
        open,
        inProgress,
        resolved,
        critical,
        bySeverity,
        byStatus,
      },
    });
  } catch (error) {
    next(error);
  }
};

