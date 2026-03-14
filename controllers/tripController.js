import { supabase } from "../services/supabaseClient.js";

/* ---------------- GET ALL TRIPS ---------------- */

export const getTrips = async (req, res) => {
  try {
    const userId = req.user.id;

    const { data, error } = await supabase
      .from("trips")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};

export const getTripById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const { data, error } = await supabase
      .from("trips")
      .select("*")
      .eq("id", id)
      .eq("user_id", userId) // Security check
      .single();

    if (error) return res.status(404).json({ error: "Trip not found" });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};

export const createTrip = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, destination, startDate, endDate, notes, budget } = req.body;

    const { data, error } = await supabase
      .from("trips")
      .insert([
        {
          user_id: userId,
          name: name,
          title: name, // Sync title with name
          destination: destination,
          start_date: startDate,
          end_date: endDate,
          notes: notes,
          budget: budget || 0
        }
      ])
      .select()
      .single();

    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const deleteTrip = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const { error } = await supabase
      .from("trips")
      .delete()
      .eq("id", id)
      .eq("user_id", userId);

    if (error) throw error;
    res.json({ message: "Trip deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};