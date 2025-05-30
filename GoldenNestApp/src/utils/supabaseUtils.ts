import { supabase } from '../../config/supabaseClient';

// COMMENTED OUT: Now using AuthContext.tsx to wrap entire app in authentication context

// export const fetchSessionUserId = async (setUserId: (id: string | null) => void) => {
//     try {
//         const { data: { session } } = await supabase.auth.getSession();
//         if (session?.user?.id) {
//             setUserId(session.user.id);
//         } else {
//             console.error("No user session found.");
//         }
//     } catch (error) {
//         console.error("Error fetching session user ID:", error);
//     }
// };

// export const fetchSessionUserPhone = async (setUserPhone: (phone: string | null) => void) => {
//     try {
//         const { data: { session }, error } = await supabase.auth.getSession();
//         if (error) throw error;

//         if (session?.user?.phone) {
//             // If phone number is directly available
//             setUserPhone(session.user.phone);
//         } else {
//             console.error("No user session found.");
//             setUserPhone(null);
//         }
//     } catch (error) {
//         console.error("Error fetching session user phone:", error);
//     }
// };


// RESIDENT FUNCTIONS ----------------------------------------------------------------------------------------

// This function takes the given user_profiles_id, and fetches the resident's id in the residents table
export const fetchResidentId = async (
    user_profiles_id: string,
    setResidentId: (resident_id: string) => void
  ) => {
    const { data, error } = await supabase
      .from('residents')
      .select('resident_id')
      .eq('user_profiles_id', user_profiles_id)
      .single();
  
    if (error) {
      console.error("Error fetching resident's id:", error);
    } else if (data?.resident_id) {
      setResidentId(data.resident_id);
    }
  }

// This function takes the given resident_id, and fetches the resident's first name
export const fetchResidentName = async (
    resident_id: string,
    setFirstName: (name: string) => void
  ) => {
    const { data, error } = await supabase
      .from('residents')
      .select('full_name')
      .eq('resident_id', resident_id)
      .single();
  
    if (error) {
      console.error("Error fetching resident's name:", error);
    } else if (data?.full_name) {
      const [first] = data.full_name.trim().split(" ");
      setFirstName(first);
    }
  }

// This function takes the given resident_id, and fetches the corresponding resident_calendar_id and activity_ids
// Note: each resident has 1 associated calendar_id and multiple activity_ids (depending on the events they signed up for)
export const fetchResidentInfo = async (
    resident_id: string,
    setCalendarId: (id: string) => void,
    setCaretakerId: (id: string) => void,
    setActivityIds: (ids: string[]) => void,
  ) => {
    // Fetch the resident's calendar ID (only one per resident)
    const residentCalendarRes = await supabase
      .from('resident_calendars')
      .select('id')
      .eq('resident_id', resident_id)
      .single(); // We expect only one result
  
    // Fetch the resident's caretaker ID (only one per resident)
    const residentCaretakerRes = await supabase
      .from('resident_caretaker_assignments')
      .select('caretaker_id')
      .eq('resident_id', resident_id)
      .single(); // One resident has one caretaker
    const caretaker_id = residentCaretakerRes.data?.caretaker_id;
  
    // Fetch the resident's activity IDs (multiple per resident)
    const activityIdsRes = await supabase
      .from('resident_activity_signups')
      .select('activity_id')
      .eq('resident_id', resident_id);
  
    // If a calendar ID exists, set it
    if (residentCalendarRes.data) {
      setCalendarId(residentCalendarRes.data.id); // Set single calendar ID
    } else {
      console.error("No calendar found for resident:", resident_id);
    }
  
    // Set caretaker id
    if (residentCaretakerRes.data) {
      setCaretakerId(residentCaretakerRes.data.caretaker_id); // Set single caretaker ID
    } else {
      console.error("No caretaker found for resident:", resident_id);
    }
  
    const activityIds = activityIdsRes.data ? activityIdsRes.data.map((activity) => activity.activity_id) : [];
    setActivityIds(activityIds); // Set multiple or empty activity IDs for all the activities they are signed up for
  }



// CARETAKER FUNCTIONS ----------------------------------------------------------------------------------------

// This function takes the given user_profiles_id, and fetches the resident's id in the residents table
export const fetchCaretakerId_byUserId = async (
    user_profiles_id: string,
    setCaretakerId: (caretaker_id: string) => void
  ) => {
    const { data, error } = await supabase
      .from('caretakers')
      .select('caretaker_id')
      .eq('user_profiles_id', user_profiles_id)
      .single();
  
    if (error) {
      console.error("Error fetching caretaker's id:", error);
    } else if (data?.caretaker_id) {
        setCaretakerId(data.caretaker_id);
    }
  }


// This function takes the given caretaker_id, and fetches the caretaker's first name
export const fetchCaretakerName = async(
    caretaker_id: string,
    setFirstName: (name: string) => void
) => {
    const { data, error } = await supabase
        .from('caretakers')
        .select('full_name')
        .eq('caretaker_id', caretaker_id)
        .single();

    if (error) {
        console.error("Error fetching caretaker's name:", error);
    } else if (data?.full_name) {
        const parts = data.full_name.split(" ");
        setFirstName(parts[0]); 
    }
}