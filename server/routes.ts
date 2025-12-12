import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertApplicationSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Application routes
  app.post("/api/applications", async (req, res) => {
    try {
      const validatedData = insertApplicationSchema.parse(req.body);
      const app = await storage.createApplication(validatedData);
      res.json(app);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.get("/api/applications", async (req, res) => {
    try {
      const applications = await storage.getAllApplications();
      res.json(applications);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/applications/:id", async (req, res) => {
    try {
      const app = await storage.getApplication(req.params.id);
      if (!app) {
        return res.status(404).json({ error: "Application not found" });
      }
      res.json(app);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/applications/status/:status", async (req, res) => {
    try {
      const applications = await storage.getApplicationsByStatus(req.params.status);
      res.json(applications);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.patch("/api/applications/:id/status", async (req, res) => {
    try {
      const { status } = req.body;
      if (!status) {
        return res.status(400).json({ error: "Status is required" });
      }
      const app = await storage.updateApplicationStatus(req.params.id, status);
      if (!app) {
        return res.status(404).json({ error: "Application not found" });
      }
      res.json(app);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Search applications by ID or NID with optional status filtering
  app.get("/api/applications/search", async (req, res) => {
    try {
      const { query, status } = req.query;
      
      if (!query || typeof query !== 'string') {
        return res.status(400).json({ error: "Search query is required" });
      }

      // Get all applications
      const allApplications = await storage.getAllApplications();
      
      // Filter by search query (Application ID or NID)
      let results = allApplications.filter((app: any) => {
        const displayId = app.displayId || app.id || '';
        const nid = app.nid || app.personalInfo?.nid || app.cardInfo?.nid || '';
        const searchTerm = query.toLowerCase();
        
        return (
          displayId.toLowerCase().includes(searchTerm) ||
          app.id.toLowerCase().includes(searchTerm) ||
          nid.toLowerCase().includes(searchTerm)
        );
      });

      // Filter by status if provided
      if (status && typeof status === 'string') {
        const statusFilter = status.split(',').map(s => s.trim());
        results = results.filter((app: any) => 
          statusFilter.includes(app.status)
        );
      }

      res.json(results);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Supabase migration endpoint - creates table automatically
  app.post("/api/migrate-to-supabase", async (req, res) => {
    try {
      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

      if (!supabaseUrl || !supabaseServiceKey) {
        return res.status(500).json({ error: "Supabase credentials not configured" });
      }

      const { createClient } = await import("@supabase/supabase-js");
      const supabase = createClient(supabaseUrl, supabaseServiceKey);

      // Auto-create table if it doesn't exist
      const createTableSQL = `
        CREATE TABLE IF NOT EXISTS public.submitted_applications (
          id VARCHAR PRIMARY KEY,
          displayId VARCHAR NOT NULL,
          name TEXT NOT NULL,
          type VARCHAR,
          personalInfo JSONB,
          nid VARCHAR,
          documents JSONB DEFAULT '[]'::jsonb,
          fieldChanges JSONB DEFAULT '[]'::jsonb,
          cardInfo JSONB,
          deliveryInfo JSONB,
          transactionInfo JSONB,
          notes JSONB DEFAULT '[]'::jsonb,
          status VARCHAR DEFAULT 'Pending',
          priority VARCHAR DEFAULT 'High',
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        
        CREATE INDEX IF NOT EXISTS idx_nid ON public.submitted_applications(nid);
        CREATE INDEX IF NOT EXISTS idx_displayid ON public.submitted_applications(displayId);
        
        ALTER TABLE public.submitted_applications ENABLE ROW LEVEL SECURITY;
        
        DO $$
        BEGIN
          IF NOT EXISTS (
            SELECT 1 FROM pg_policies 
            WHERE tablename = 'submitted_applications' 
            AND policyname = 'Enable read access for all users'
          ) THEN
            CREATE POLICY "Enable read access for all users" 
            ON public.submitted_applications FOR SELECT USING (true);
          END IF;
          
          IF NOT EXISTS (
            SELECT 1 FROM pg_policies 
            WHERE tablename = 'submitted_applications' 
            AND policyname = 'Enable insert for all users'
          ) THEN
            CREATE POLICY "Enable insert for all users" 
            ON public.submitted_applications FOR INSERT WITH CHECK (true);
          END IF;
          
          IF NOT EXISTS (
            SELECT 1 FROM pg_policies 
            WHERE tablename = 'submitted_applications' 
            AND policyname = 'Enable update for all users'
          ) THEN
            CREATE POLICY "Enable update for all users" 
            ON public.submitted_applications FOR UPDATE USING (true);
          END IF;
        END $$;
      `;

      // Try to create table (might already exist, which is fine)
      try {
        await supabase.rpc("exec_sql", { sql: createTableSQL });
      } catch (err) {
        // Table might already exist or RPC not available - continue anyway
        console.log("Table creation attempt completed");
      }

      const applicationsData = req.body.applications || [];

      if (applicationsData.length === 0) {
        return res.json({ success: true, count: 0, message: "No applications to migrate" });
      }

      // Insert applications with upsert
      for (const app of applicationsData) {
        const { error } = await supabase
          .from("submitted_applications")
          .upsert({
            ...app,
            created_at: app.created_at || new Date().toISOString(),
            updated_at: new Date().toISOString(),
          }, {
            onConflict: "id"
          });

        if (error && error.message && !error.message.includes("duplicate key")) {
          console.error("Migration error:", error);
          return res.status(400).json({ error: error.message });
        }
      }

      res.json({ success: true, count: applicationsData.length, message: "Data migrated successfully" });
    } catch (error: any) {
      console.error("Migration error:", error);
      res.status(500).json({ error: error.message || "Server error" });
    }
  });

  return httpServer;
}
