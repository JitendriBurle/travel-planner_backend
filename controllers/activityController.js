import { supabase } from "../services/supabaseClient.js";

/* ---------------- GET ACTIVITIES ---------------- */

export const getActivities = async (req, res) => {
  try {
    const { tripId } = req.params;
    const userId = req.user.id;

    if (!tripId || tripId === "undefined") {
      return res.status(400).json({ error: "Invalid Trip ID" });
    }

    const { data: trip, error: tripError } = await supabase
      .from("trips")
      .select("id")
      .eq("id", tripId)
      .eq("user_id", userId)
      .single();

    if (tripError || !trip) {
      console.warn("Unauthorized or non-existent trip access attempted:", { tripId, userId });
      return res.status(403).json({ error: "Unauthorized access to this trip" });
    }

    const { data, error } = await supabase
      .from("itinerary")
      .select("*")
      .eq("trip_id", tripId)
      .order("day", { ascending: true })
      .order("time", { ascending: true });

    if (error) {
      console.error("Supabase Error fetching activities:", error);
      throw error;
    }

    const mapped = (data || []).map(a => ({
      ...a,
      title: a.activity,
      type: a.category
    }));

    res.json(mapped);
  } catch (err) {
    console.error("GET Activities Error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

/* ---------------- CREATE ACTIVITY ---------------- */

export const createActivity = async (req, res) => {
  try {
    const { trip_id, day, title, location, time, type, latitude, longitude } = req.body;
    const userId = req.user.id;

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

    const { data, error } = await supabase
      .from("itinerary")
      .insert([
        {
          trip_id,
          day,
          activity: title,
          location,
          time: time || null,
          category: type || 'activity'
          // removed notes column as it doesn't exist in schema
        }
      ])
      .select()
      .single();

    if (error) {
      console.error("Supabase Error creating activity:", error);
      return res.status(500).json({ error: error.message });
    }

    res.json({
      ...data,
      title: data.activity,
      type: data.category
    });
  } catch (err) {
    console.error("CREATE Activity Error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

/* ---------------- DELETE ACTIVITY ---------------- */

export const deleteActivity = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Delete activity only if it belongs to a trip owned by the user
    const { data: activity, error: activityError } = await supabase
      .from("itinerary")
      .select("*, trips!inner(user_id)")
      .eq("id", id)
      .eq("trips.user_id", userId)
      .single();

    if (activityError || !activity) {
      return res.status(403).json({ error: "Unauthorized to delete this activity" });
    }

    const { error } = await supabase
      .from("itinerary")
      .delete()
      .eq("id", id);

    if (error) throw error;

    res.json({ message: "Activity deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

/* ---------------- UPDATE ACTIVITY ---------------- */

export const updateActivity = async (req, res) => {
  try {
    const { id } = req.params;
    const { day, title, location, time, type, latitude, longitude } = req.body;
    const userId = req.user.id;
    
    // Check ownership before update
    const { data: activity, error: activityError } = await supabase
      .from("itinerary")
      .select("*, trips!inner(user_id)")
      .eq("id", id)
      .eq("trips.user_id", userId)
      .single();

    if (activityError || !activity) {
      return res.status(403).json({ error: "Unauthorized to update this activity" });
    }

    const { data, error } = await supabase
      .from("itinerary")
      .update({ day, activity: title, location, time, category: type })
      .eq("id", id)
      .select().single();

    if (error) {
      console.error("Supabase Error updating activity:", error);
      throw error;
    }
    res.json({ ...data, title: data.activity, type: data.category });
  } catch (err) {
    console.error("UPDATE Activity Error:", err);
    res.status(500).json({ error: "Server error" });
  }
};
