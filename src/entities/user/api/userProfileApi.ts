import { supabase } from "../../../shared/api/supabaseClient";

export interface UserProfile {
  sex: "male" | "female" | null;
  age: number | null;
  height: number | null;
  weight: number | null;
}

export const getUserProfile = async (telegramId: number) => {
  const { data, error } = await supabase
    .from("user_profiles")
    .select("sex, age, height, weight")
    .eq("user_id", telegramId)
    .maybeSingle<UserProfile>();

  if (error) {
    console.error("Failed to fetch profile:", error);
    throw error;
  }

  return data;
};

export const updateUserProfile = async ({
  telegramId,
  sex,
  age,
  height,
  weight,
}: {
  telegramId: number;
  sex: "male" | "female" | null;
  age: number | null;
  height: number | null;
  weight: number | null;
}) => {
  const { data, error } = await supabase
    .from("user_profiles")
    .upsert(
      {
        user_id: telegramId,
        sex,
        age,
        height,
        weight,
      },
      {
        onConflict: "user_id",
      },
    )
    .select();

  if (error) {
    console.error("Failed to update profile:", error);
    throw error;
  }

  return data;
};
