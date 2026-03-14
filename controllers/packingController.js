import { supabase } from "../services/supabaseClient.js";

export const getPackingLists = async (req, res) => {
  try {
    const { tripId } = req.params;
    const userId = req.user.id;

    const { data, error } = await supabase
      .from("packing_lists")
      .select("*")
      .eq("trip_id", tripId)
      .eq("user_id", userId);

    if (error) {
      console.error("GET Packing Lists Error:", error);
      return res.status(500).json({ error: error.message });
    }
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};

export const getPackingItems = async (req, res) => {
  try {
    const { listId } = req.params;
    const userId = req.user.id;
    const { data, error } = await supabase
      .from("packing_items")
      .select("*")
      .eq("list_id", listId)
      .eq("user_id", userId);

    if (error) {
      console.error("GET Packing Items Error:", error);
      return res.status(500).json({ error: error.message });
    }
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};

export const createPackingList = async (req, res) => {
  try {
    const { tripId, name } = req.body;
    const userId = req.user.id;

    const { data, error } = await supabase
      .from("packing_lists")
      .insert({ 
        trip_id: tripId, 
        user_id: userId,
        name 
      })
      .select()
      .single();

    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const addItems = async (req, res) => {
  try {
    const items = req.body; // array of items
    const userId = req.user.id;
    
    // Supplement items with userId for SaaS multi-tenancy
    const enrichedItems = items.map(item => ({ ...item, user_id: userId }));

    const { error } = await supabase
      .from("packing_items")
      .insert(enrichedItems);

    if (error) throw error;
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const toggleItem = async (req, res) => {
  try {
    const { id } = req.params;
    const { packed } = req.body;

    const { error } = await supabase
      .from("packing_items")
      .update({ packed })
      .eq("id", id);

    if (error) throw error;
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const addCustomItem = async (req, res) => {
  try {
    const { listId, name } = req.body;
    const userId = req.user.id;

    const { data, error } = await supabase
      .from("packing_items")
      .insert({
        list_id: listId,
        user_id: userId,
        name,
        category: "Custom",
        packed: false,
      })
      .select();

    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const deletePackingList = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    await supabase
      .from("packing_items")
      .delete()
      .eq("list_id", id)
      .eq("user_id", userId);

    const { error } = await supabase
      .from("packing_lists")
      .delete()
      .eq("id", id)
      .eq("user_id", userId);

    if (error) throw error;
    res.json({ success: true });
  } catch (err) {
    console.error("DELETE Packing List Error:", err);
    res.status(500).json({ error: err.message });
  }
};

export const deletePackingItem = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const { error } = await supabase
      .from("packing_items")
      .delete()
      .eq("id", id)
      .eq("user_id", userId);

    if (error) throw error;
    res.json({ success: true });
  } catch (err) {
    console.error("DELETE Packing Item Error:", err);
    res.status(500).json({ error: err.message });
  }
};