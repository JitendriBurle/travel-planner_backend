import { supabase } from "../services/supabaseClient.js";
import crypto from "crypto";

export const shareTrip = async (req, res) => {
  try {

    const { id } = req.params;

    const token = crypto.randomBytes(16).toString("hex");

    const { error } = await supabase
      .from("trips")
      .update({ share_token: token })
      .eq("id", id);

    if (error) {
      console.error("Supabase Error sharing trip:", error);
      return res.status(500).json({ error: error.message });
    }

    res.json({
      shareUrl: `${process.env.FRONTEND_URL}/shared/${token}`,
      token: token
    });

  } catch (err) {
    console.error("SHARE Trip Error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

export const getSharedTrip = async (req, res) => {

  const { token } = req.params;

  const { data, error } = await supabase
    .from("trips")
    .select("*")
    .eq("share_token", token)
    .single();

  if (error) return res.status(404).json({ error: "Trip not found" });

  res.json(data);
};