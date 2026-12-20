import express from "express";

const router = express.Router();

router.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    service: "CloudOps API",
    status: "healthy",
    timestamp: new Date().toISOString(),
  });
});

export default router;