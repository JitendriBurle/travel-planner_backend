import { supabase } from "../services/supabaseClient.js";

export const getReviews = async (req, res) => {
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
      .from("reviews")
      .select("*")
      .eq("trip_id", tripId)
      .order("created_at", { ascending: false });

    if (error) return res.status(500).json({ error: error.message });

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};

export const createReview = async (req, res) => {
  try {
    const { tripId, place, rating, title, content } = req.body;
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
      .from("reviews")
      .insert({
        user_id: userId,
        trip_id: tripId,
        place,
        rating,
        title,
        content
      })
      .select()
      .single();

    if (error) return res.status(500).json({ error: error.message });

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const deleteReview = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Check ownership
    const { data: review, error: authError } = await supabase
      .from("reviews")
      .select("*")
      .eq("id", id)
      .single();

    if (authError || !review) {
      return res.status(403).json({ error: "Unauthorized to delete this review" });
    }

    // Verify user owns the trip
    const { data: trip } = await supabase
      .from("trips")
      .select("id")
      .eq("id", review.trip_id)
      .eq("user_id", userId)
      .single();

    if (!trip) {
      return res.status(403).json({ error: "Unauthorized: you do not own the parent trip" });
    }

    const { error } = await supabase
      .from("reviews")
      .delete()
      .eq("id", id);

    if (error) return res.status(500).json({ error: error.message });

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};