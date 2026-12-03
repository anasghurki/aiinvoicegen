import express from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import {
  getClients,
  getClientInvoices,
  createClient,
  updateClient,
  deleteClient,
} from "../controllers/clientController.js";

const clientRouter = express.Router();
clientRouter.use(requireAuth);

clientRouter.get("/", getClients);
clientRouter.get("/:id/invoices", getClientInvoices);
clientRouter.post("/", createClient);
clientRouter.put("/:id", updateClient);
clientRouter.delete("/:id", deleteClient);

export default clientRouter;
