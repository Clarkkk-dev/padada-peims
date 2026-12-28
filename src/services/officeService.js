
import { supabase } from "../lib/supabase";

// 1. Get all offices
export async function getOffices() {
  const { data, error } = await supabase
    .from("offices")
    .select("*")
    .order("office_name", { ascending: true });

  if (error) throw error;
  return data;
}

// 2. Get active offices only
export async function getActiveOffices() {
  const { data, error } = await supabase
    .from("offices")
    .select("*")
    .eq("is_active", true)
    .order("office_name", { ascending: true });

  if (error) throw error;
  return data;
}

// 3. Get one office by ID
export async function getOfficeById(id) {
  const { data, error } = await supabase
    .from("offices")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw error;
  return data;
}

// 4. Create a new office
export async function createOffice(office) {
  const { data, error } = await supabase
    .from("offices")
    .insert({
      office_name: office.office_name.trim(),
      address: office.address?.trim() || null,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

// 5. Update office information
export async function updateOffice(id, office) {
  const { data, error } = await supabase
    .from("offices")
    .update({
      office_name: office.office_name.trim(),
      address: office.address?.trim() || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// 6. Activate or deactivate an office
export async function toggleOfficeStatus(id, isActive) {
  const { data, error } = await supabase
    .from("offices")
    .update({
      is_active: isActive,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// 7. Permanently delete an office
export async function deleteOffice(id) {
  const { error } = await supabase
    .from("offices")
    .delete()
    .eq("id", id);

  if (error) throw error;

  return true;
}
