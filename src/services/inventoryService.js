
import { supabase } from "../lib/supabase";

// Get all property records
export async function getPropertyRecords() {
  const { data, error } = await supabase
    .from("property_records")
    .select(`
      *,
      offices (
        id,
        office_name,
        address
      ),
      categories (
        id,
        category_name
      )
    `)
    .order("property_name", { ascending: true });

  if (error) throw error;

  return data;
}

// Get property records by office
export async function getPropertyRecordsByOffice(officeId) {
  const { data, error } = await supabase
    .from("property_records")
    .select(`
      *,
      offices (
        id,
        office_name,
        address
      ),
      categories (
        id,
        category_name
      )
    `)
    .eq("office_id", officeId)
    .order("property_name", { ascending: true });

  if (error) throw error;

  return data;
}

// Get one property record
export async function getPropertyRecordById(id) {
  const { data, error } = await supabase
    .from("property_records")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw error;

  return data;
}

// Prepare data before saving
function preparePropertyData(property) {
  const serviceable = Number(property.physical_count_serviceable || 0);
  const unserviceable = Number(property.physical_count_unserviceable || 0);

  return {
    office_id: property.office_id,
    category_id: property.category_id,
    property_name: property.property_name.trim(),
    unit_of_measure: property.unit_of_measure.trim(),
    unit_value: Number(property.unit_value),

    balance_pec: Number(property.balance_pec),

    physical_count_serviceable: serviceable,
    physical_count_unserviceable: unserviceable,

    // Automatically calculate total physical count
    physical_count: serviceable + unserviceable,

    // Retained for compatibility with the existing database schema.
    condition: unserviceable > 0 ? "Unserviceable" : "Serviceable",

    remarks: property.remarks?.trim() || null,
  };
}

// Create property record
export async function createPropertyRecord(property) {
  const { data, error } = await supabase
    .from("property_records")
    .insert(preparePropertyData(property))
    .select()
    .single();

  if (error) throw error;

  return data;
}

// Update property record
export async function updatePropertyRecord(id, property) {
  const { data, error } = await supabase
    .from("property_records")
    .update({
      ...preparePropertyData(property),
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;

  return data;
}

// Delete property record
export async function deletePropertyRecord(id) {
  const { error } = await supabase
    .from("property_records")
    .delete()
    .eq("id", id);

  if (error) throw error;

  return true;
}

// Calculate total quantity variance
export function calculateVariance(property) {
  const pecBalance = Number(property.balance_pec || 0);

  const serviceable = Number(property.physical_count_serviceable || 0);
  const unserviceable = Number(property.physical_count_unserviceable || 0);

  const physicalCount = serviceable + unserviceable;
  const unitValue = Number(property.unit_value || 0);

  const variance = physicalCount - pecBalance;

  return {
    physicalCount,
    shortage: variance < 0 ? Math.abs(variance) : 0,
    overage: variance > 0 ? variance : 0,
    shortageValue: variance < 0 ? Math.abs(variance) * unitValue : 0,
    overageValue: variance > 0 ? variance * unitValue : 0,

    serviceable,
    unserviceable,
  };
}
