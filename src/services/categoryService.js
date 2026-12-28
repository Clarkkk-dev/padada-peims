
import { supabase } from "../lib/supabase";

// 1. Get all categories
export async function getCategories() {
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("category_name", { ascending: true });

  if (error) throw error;
  return data;
}

// 2. Get active categories only
export async function getActiveCategories() {
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .eq("is_active", true)
    .order("category_name", { ascending: true });

  if (error) throw error;
  return data;
}

// 3. Get one category
export async function getCategoryById(id) {
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw error;
  return data;
}

// 4. Create category
export async function createCategory(category) {
  const { data, error } = await supabase
    .from("categories")
    .insert({
      category_name: category.category_name.trim(),
      description: category.description?.trim() || null,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

// 5. Update category
export async function updateCategory(id, category) {
  const { data, error } = await supabase
    .from("categories")
    .update({
      category_name: category.category_name.trim(),
      description: category.description?.trim() || null,
    })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// 6. Activate or deactivate category
export async function toggleCategoryStatus(id, isActive) {
  const { data, error } = await supabase
    .from("categories")
    .update({
      is_active: isActive,
    })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// 7. Permanently delete category
export async function deleteCategory(id) {
  const { error } = await supabase
    .from("categories")
    .delete()
    .eq("id", id);

  if (error) throw error;

  return true;
}
