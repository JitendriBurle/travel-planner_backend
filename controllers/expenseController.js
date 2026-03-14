import { supabase } from "../services/supabaseClient.js";

/* GET EXPENSES BY TRIP */
export const getExpenses = async (req, res) => {
  try {
    const { tripId } = req.params;
    const userId = req.user.id;

    // Verify trip ownership first (safer than assuming user_id column on expenses)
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
      .from("expenses")
      .select("*")
      .eq("trip_id", tripId);

    if (error) {
      console.error("GET Expenses Error:", error);
      return res.status(500).json({ error: error.message });
    }
    res.json(data);
  } catch (err) {
    console.error("GET Expenses Crash:", err);
    res.status(500).json({ error: "Server error" });
  }
};

/* CREATE EXPENSE */
export const createExpense = async (req, res) => {
  try {
    const { tripId, title, amount, category } = req.body;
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
      .from("expenses")
      .insert({
        trip_id: tripId,
        title,
        amount,
        category
      })
      .select()
      .single();

    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/* DELETE EXPENSE */
export const deleteExpense = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Check ownership via trip link
    const { data: expense, error: authError } = await supabase
      .from("expenses")
      .select("*, trips!inner(user_id)")
      .eq("id", id)
      .eq("trips.user_id", userId)
      .single();

    if (authError || !expense) {
      return res.status(403).json({ error: "Unauthorized to delete this expense" });
    }

    const { error } = await supabase
      .from("expenses")
      .delete()
      .eq("id", id);

    if (error) throw error;
    res.json({ message: "Expense deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/* UPDATE EXPENSE */
export const updateExpense = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, amount, category } = req.body;
    const userId = req.user.id;

    // Check ownership via trip link
    const { data: expense, error: authError } = await supabase
      .from("expenses")
      .select("*, trips!inner(user_id)")
      .eq("id", id)
      .eq("trips.user_id", userId)
      .single();

    if (authError || !expense) {
      return res.status(403).json({ error: "Unauthorized to update this expense" });
    }

    const { data, error } = await supabase
      .from("expenses")
      .update({ title, amount, category })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};
