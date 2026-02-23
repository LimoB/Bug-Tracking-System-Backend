import { Request, Response, NextFunction } from "express";
import {
  getBugActivityService,
} from "./activity.service";

//
// GET /api/activity/bug/:bugId
//
export const getBugActivity = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const bugId = Number(req.params.bugId);

  if (isNaN(bugId)) {
    res.status(400).json({ message: "Invalid bug ID" });
    return;
  }

  try {
    const activity = await getBugActivityService(bugId);

    if (!activity.length) {
      res.status(404).json({ message: "No activity found" });
      return;
    }

    res.status(200).json(activity);
  } catch (error) {
    next(error);
  }
};