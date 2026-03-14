import { supabase } from "../services/supabaseClient.js";

/* GET REMINDERS */
export const getReminders = async (req, res) => {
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
      .from("reminders")
      .select("*")
      .eq("trip_id", tripId)
      .order("due_date", { ascending: true });

    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};

/* CREATE REMINDER */
export const createReminder = async (req, res) => {
  try {
    const { tripId, title, description, due_date } = req.body;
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
      .from("reminders")
      .insert({
        user_id: userId,
        trip_id: tripId,
        title,
        description,
        due_date
      })
      .select()
      .single();

    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/* UPDATE REMINDER */
export const updateReminder = async (req, res) => {
  try {
    const { id } = req.params;
    const { completed } = req.body;
    const userId = req.user.id;

    // Check ownership
    const { data: reminder, error: authError } = await supabase
      .from("reminders")
      .select("*")
      .eq("id", id)
      .single();

    if (authError || !reminder) {
      return res.status(403).json({ error: "Unauthorized to update this reminder" });
    }

    // Verify user owns the trip
    const { data: trip } = await supabase
      .from("trips")
      .select("id")
      .eq("id", reminder.trip_id)
      .eq("user_id", userId)
      .single();

    if (!trip) {
      return res.status(403).json({ error: "Unauthorized: you do not own the parent trip" });
    }

    const { error } = await supabase
      .from("reminders")
      .update({ completed })
      .eq("id", id);

    if (error) throw error;
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/* DELETE REMINDER */
export const deleteReminder = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Check ownership
    const { data: reminder, error: authError } = await supabase
      .from("reminders")
      .select("*")
      .eq("id", id)
      .single();

    if (authError || !reminder) {
      return res.status(403).json({ error: "Unauthorized to delete this reminder" });
    }

    // Verify user owns the trip
    const { data: trip } = await supabase
      .from("trips")
      .select("id")
      .eq("id", reminder.trip_id)
      .eq("user_id", userId)
      .single();

    if (!trip) {
      return res.status(403).json({ error: "Unauthorized: you do not own the parent trip" });
    }

    const { error } = await supabase
      .from("reminders")
      .delete()
      .eq("id", id);

    if (error) throw error;
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};