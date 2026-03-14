import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { supabase } from "../services/supabaseClient.js";

export const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validate input
    if (!name || !email || !password) {
      return res.status(400).json({ error: "Name, email and password are required" });
    }

    // Check if user already exists
    const { data: existingUser } = await supabase
      .from("users")
      .select("id")
      .eq("email", email)
      .single();

    if (existingUser) {
      return res.status(400).json({ error: "Email already registered" });
    }

    const hashed = await bcrypt.hash(password, 10);

    const { data, error } = await supabase
      .from("users")
      .insert([
        {
          name,
          email,
          password: hashed,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error("SUPABASE ERROR:", error);
      return res.status(400).json({ error: error.message });
    }

    const token = jwt.sign(
      { id: data.id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      token,
      user: { id: data.id, email: data.email },
      profile: { 
        name: data.name,
        bio: data.bio || "",
        travel_style: data.travel_style || "Explorer",
        location: data.location || ""
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body;

  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("email", email)
    .single();

  if (!data) return res.status(400).json({ error: "User not found" });

  const valid = await bcrypt.compare(password, data.password);

  if (!valid) return res.status(400).json({ error: "Invalid password" });

  const token = jwt.sign({ id: data.id }, process.env.JWT_SECRET);

  res.json({
    token,
    user: { id: data.id, email: data.email },
    profile: { 
      name: data.name,
      bio: data.bio || "",
      travel_style: data.travel_style || "Explorer",
      location: data.location || ""
    }
  });
};

export const me = async (req, res) => {
  try {
    const userId = req.user.id;

    const { data, error } = await supabase
      .from("users")
      .select("id,email,name,bio,travel_style,location")
      .eq("id", userId)
      .single();

    if (error || !data) {
      return res.status(404).json({ error: "User profile not found" });
    }

    res.json({
      user: { id: data.id, email: data.email },
      profile: { 
        name: data.name,
        bio: data.bio || "",
        travel_style: data.travel_style || "Explorer",
        location: data.location || ""
      }
    });
  } catch (err) {
    console.error("ME ERROR:", err);
    res.status(500).json({ error: "Server error" });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, bio, travel_style, location } = req.body;

    const { data, error } = await supabase
      .from("users")
      .update({ name, bio, travel_style, location })
      .eq("id", userId)
      .select()
      .single();

    if (error) {
      console.error("UPDATE ERROR:", error);
      return res.status(error.code === 'PGRST116' ? 404 : 400).json({ error: error.message });
    }

    res.json({
      user: { id: data.id, email: data.email },
      profile: { 
        name: data.name,
        bio: data.bio || "",
        travel_style: data.travel_style || "Explorer",
        location: data.location || ""
      }
    });
  } catch (err) {
    console.error("UPDATE CATCH ERROR:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};