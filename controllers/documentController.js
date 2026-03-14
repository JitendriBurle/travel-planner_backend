import { supabase, supabaseAdmin } from "../services/supabaseClient.js";

export const getDocuments = async (req, res) => {
  try {
    const { tripId } = req.params;
    const userId = req.user.id;

    // Verify trip ownership
    const { data: trip, error: tripError } = await supabase
      .from("trips")
      .select("id")
      .eq("id", tripId)
      .eq("user_id", userId)
      .single();

    if (tripError || !trip) {
      return res.status(403).json({ error: "Unauthorized access to this trip" });
    }

    const { data, error } = await supabase
      .from("documents")
      .select("*")
      .eq("trip_id", tripId);

    if (error) throw error;

    res.json(data);
  } catch (err) {
    console.error("GET Documents Error:", err);
    res.status(500).json({ error: err.message });
  }
};

export const createDocument = async (req, res) => {
  try {
    const { trip_id, name, type, content } = req.body;
    const userId = req.user.id;
    const file = req.file;

    if (!trip_id || !name) {
      return res.status(400).json({ error: "trip_id and name are required" });
    }

    // Verify trip ownership
    const { data: trip, error: tripError } = await supabase
      .from("trips")
      .select("id")
      .eq("id", trip_id)
      .eq("user_id", userId)
      .single();

    if (tripError || !trip) {
      return res.status(403).json({ error: "Unauthorized access to this trip" });
    }

    let file_url = null;
    let storageError = null;

    if (file) {
      try {
        const fileName = `${userId}/${trip_id}/${Date.now()}-${file.originalname.replace(/\s+/g, "_")}`;
        const { data: uploadData, error: uploadErr } = await supabaseAdmin.storage
          .from("documents")
          .upload(fileName, file.buffer, {
            contentType: file.mimetype,
            upsert: false,
          });

        if (uploadErr) {
          storageError = uploadErr.message;
        } else {
          const { data: publicUrlData } = supabaseAdmin.storage
            .from("documents")
            .getPublicUrl(fileName);
          file_url = publicUrlData?.publicUrl || null;
        }
      } catch (storageErr) {
        storageError = storageErr.message;
      }
    }

    const { data, error } = await supabase
      .from("documents")
      .insert({
        user_id: userId,
        trip_id,
        name,
        type,
        content,
        file_url,
      })
      .select()
      .single();

    if (error) {
      return res.status(500).json({ error: error.message, storageError });
    }

    res.json({ ...data, storageError: storageError || undefined });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const deleteDocument = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Check ownership via trip link
    const { data: doc, error: authError } = await supabase
      .from("documents")
      .select("*, trips!inner(user_id)")
      .eq("id", id)
      .eq("trips.user_id", userId)
      .single();

    if (authError || !doc) {
      return res.status(403).json({ error: "Unauthorized to delete this document" });
    }

    // Delete from DB
    const { error } = await supabase
      .from("documents")
      .delete()
      .eq("id", id);

    if (error) throw error;

    // Storage cleanup
    if (doc?.file_url) {
      try {
        const url = new URL(doc.file_url);
        const pathParts = url.pathname.split("/storage/v1/object/public/documents/");
        if (pathParts.length > 1) {
          await supabaseAdmin.storage.from("documents").remove([pathParts[1]]);
        }
      } catch (storageErr) {
        console.warn("Could not delete from storage:", storageErr.message);
      }
    }

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const downloadDocument = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const { data: doc, error } = await supabase
      .from("documents")
      .select("*, trips!inner(user_id)")
      .eq("id", id)
      .eq("trips.user_id", userId)
      .single();

    if (error || !doc) {
      return res.status(404).json({ error: "Document not found" });
    }

    if (!doc.file_url) {
      return res.status(404).json({ error: "No file attached" });
    }

    res.redirect(doc.file_url);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};