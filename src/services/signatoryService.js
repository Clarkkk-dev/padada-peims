
import { supabase } from "../lib/supabase";

// 1. Get all signatories with their assigned offices
export async function getSignatories() {
  const { data, error } = await supabase
    .from("signatories")
    .select(`
      *,
      offices (
        id,
        office_name
      )
    `)
    .order("signatory_name", { ascending: true });

  if (error) throw error;

  return data || [];
}

// 2. Get active signatories
export async function getActiveSignatories() {
  const { data, error } = await supabase
    .from("signatories")
    .select("*")
    .eq("is_active", true)
    .order("signatory_name", { ascending: true });

  if (error) throw error;

  return data || [];
}

// 3. Get active signatories by office
export async function getSignatoriesByOffice(officeId) {
  const { data, error } = await supabase
    .from("signatories")
    .select("*")
    .eq("office_id", officeId)
    .eq("is_active", true)
    .order("signatory_name", { ascending: true });

  if (error) throw error;

  return data || [];
}

// 4. Create signatory
export async function createSignatory(signatoryData) {
  const { data, error } = await supabase
    .from("signatories")
    .insert([
      {
        office_id: signatoryData.office_id || null,
        signatory_name: signatoryData.signatory_name.trim(),
        position: signatoryData.position.trim(),
      },
    ])
    .select()
    .single();

  if (error) throw error;

  return data;
}

// 5. Update signatory
export async function updateSignatory(id, signatoryData) {
  const { data, error } = await supabase
    .from("signatories")
    .update({
      office_id: signatoryData.office_id || null,
      signatory_name: signatoryData.signatory_name.trim(),
      position: signatoryData.position.trim(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;

  return data;
}

// 6. Activate or deactivate signatory
export async function toggleSignatoryStatus(id, isActive) {
  const { data, error } = await supabase
    .from("signatories")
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

// 7. Delete signatory
export async function deleteSignatory(id) {
  const { error } = await supabase
    .from("signatories")
    .delete()
    .eq("id", id);

  if (error) throw error;

  return true;
}
