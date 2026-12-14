package com.realestate.util;

import java.util.*;

public class IndiaLocationData {

    private static final Map<String, List<String>> STATE_DISTRICTS_MAP = new LinkedHashMap<>();

    static {
        STATE_DISTRICTS_MAP.put("Andhra Pradesh", Arrays.asList(
                "Anantapur", "Chittoor", "East Godavari", "Guntur", "Kadapa", "Krishna",
                "Kurnool", "Nellore", "Prakasam", "Srikakulam", "Visakhapatnam", "Vizianagaram",
                "West Godavari", "Amaravati", "Vijayawada", "Tirupati", "Rajahmundry", "Kakinada", "Mangalagiri"
        ));
        STATE_DISTRICTS_MAP.put("Arunachal Pradesh", Arrays.asList(
                "Itanagar", "Tawang", "West Kameng", "East Kameng", "Papum Pare", "Changlang", "Lower Subansiri"
        ));
        STATE_DISTRICTS_MAP.put("Assam", Arrays.asList(
                "Guwahati", "Kamrup", "Dibrugarh", "Jorhat", "Silchar", "Nagaon", "Tezpur", "Tinsukia", "Barpeta"
        ));
        STATE_DISTRICTS_MAP.put("Bihar", Arrays.asList(
                "Patna", "Gaya", "Bhagalpur", "Muzaffarpur", "Purnia", "Darbhanga", "Bihar Sharif", "Arrah", "Begusarai"
        ));
        STATE_DISTRICTS_MAP.put("Chhattisgarh", Arrays.asList(
                "Raipur", "Bhilai", "Bilaspur", "Korba", "Durg", "Rajnandgaon", "Jagdalpur", "Ambikapur"
        ));
        STATE_DISTRICTS_MAP.put("Goa", Arrays.asList(
                "North Goa", "South Goa", "Panaji", "Margao", "Vasco da Gama", "Mapusa", "Ponda"
        ));
        STATE_DISTRICTS_MAP.put("Gujarat", Arrays.asList(
                "Ahmedabad", "Surat", "Vadodara", "Rajkot", "Bhavnagar", "Jamnagar", "Gandhinagar", "Junagadh", "Anand", "Navsari", "Morbi"
        ));
        STATE_DISTRICTS_MAP.put("Haryana", Arrays.asList(
                "Gurugram", "Faridabad", "Panipat", "Ambala", "Yamunanagar", "Rohtak", "Hisar", "Karnal", "Sonipat", "Panchkula"
        ));
        STATE_DISTRICTS_MAP.put("Himachal Pradesh", Arrays.asList(
                "Shimla", "Dharamshala", "Mandi", "Solan", "Kullu", "Manali", "Bilaspur", "Hamirpur", "Una"
        ));
        STATE_DISTRICTS_MAP.put("Jharkhand", Arrays.asList(
                "Ranchi", "Jamshedpur", "Dhanbad", "Bokaro", "Deoghar", "Hazaribagh", "Giridih", "Ramgarh"
        ));
        STATE_DISTRICTS_MAP.put("Karnataka", Arrays.asList(
                "Bangalore Urban", "Bangalore Rural", "Bangalore", "Mysuru", "Mangaluru", "Hubballi-Dharwad", "Belagavi",
                "Kalaburagi", "Davanagere", "Ballari", "Vijayapura", "Shivamogga", "Tumakuru", "Udupi", "Bidar", "Hassan",
                "Whitefield", "Electronic City", "Indiranagar", "HSR Layout", "Devanahalli"
        ));
        STATE_DISTRICTS_MAP.put("Kerala", Arrays.asList(
                "Thiruvananthapuram", "Kochi", "Kozhikode", "Thrissur", "Kollam", "Palakkad", "Alappuzha", "Kannur", "Kottayam", "Malappuram"
        ));
        STATE_DISTRICTS_MAP.put("Madhya Pradesh", Arrays.asList(
                "Bhopal", "Indore", "Jabalpur", "Gwalior", "Ujjain", "Sagar", "Dewas", "Satna", "Ratlam", "Rewa"
        ));
        STATE_DISTRICTS_MAP.put("Maharashtra", Arrays.asList(
                "Mumbai", "Mumbai Suburban", "Pune", "Nagpur", "Thane", "Nashik", "Navi Mumbai", "Aurangabad", "Solapur",
                "Kolhapur", "Amravati", "Nanded", "Jalgaon", "Akola", "Andheri", "Bandra", "Hinjewadi", "Wakad", "Kalyan"
        ));
        STATE_DISTRICTS_MAP.put("Manipur", Arrays.asList(
                "Imphal East", "Imphal West", "Bishnupur", "Thoubal", "Churachandpur", "Ukhrul"
        ));
        STATE_DISTRICTS_MAP.put("Meghalaya", Arrays.asList(
                "Shillong", "East Khasi Hills", "West Garo Hills", "Jaintia Hills", "Ri-Bhoi", "Tura"
        ));
        STATE_DISTRICTS_MAP.put("Mizoram", Arrays.asList(
                "Aizawl", "Lunglei", "Champhai", "Serchhip", "Kolasib", "Mamit"
        ));
        STATE_DISTRICTS_MAP.put("Nagaland", Arrays.asList(
                "Kohima", "Dimapur", "Mokokchung", "Tuensang", "Wokha", "Zunheboto"
        ));
        STATE_DISTRICTS_MAP.put("Odisha", Arrays.asList(
                "Bhubaneswar", "Cuttack", "Rourkela", "Berhampur", "Sambalpur", "Puri", "Balasore", "Bhadrak"
        ));
        STATE_DISTRICTS_MAP.put("Punjab", Arrays.asList(
                "Ludhiana", "Amritsar", "Jalandhar", "Patiala", "Bathinda", "Mohali", "Hoshiarpur", "Pathankot"
        ));
        STATE_DISTRICTS_MAP.put("Rajasthan", Arrays.asList(
                "Jaipur", "Jodhpur", "Kota", "Bikaner", "Ajmer", "Udaipur", "Bhilwara", "Alwar", "Bharatpur", "Sikar"
        ));
        STATE_DISTRICTS_MAP.put("Sikkim", Arrays.asList(
                "Gangtok", "Namchi", "Gyalshing", "Mangan", "Pakyong", "Soreng"
        ));
        STATE_DISTRICTS_MAP.put("Tamil Nadu", Arrays.asList(
                "Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem", "Tirunelveli", "Erode", "Vellore",
                "Thoothukudi", "Dindigul", "Thanjavur", "Kanchipuram", "Chengalpattu", "Tiruppur", "OMR", "ECR", "Anna Nagar"
        ));
        STATE_DISTRICTS_MAP.put("Telangana", Arrays.asList(
                "Hyderabad", "Ranga Reddy", "Medchal-Malkajgiri", "Warangal", "Nizamabad", "Khammam", "Karimnagar",
                "Ramagundam", "Mahabubnagar", "Nalgonda", "Gachibowli", "HITEC City", "Shamshabad", "Madhapur", "Jubilee Hills"
        ));
        STATE_DISTRICTS_MAP.put("Tripura", Arrays.asList(
                "Agartala", "West Tripura", "North Tripura", "South Tripura", "Dhalai", "Unakoti"
        ));
        STATE_DISTRICTS_MAP.put("Uttar Pradesh", Arrays.asList(
                "Lucknow", "Kanpur", "Noida", "Greater Noida", "Ghaziabad", "Varanasi", "Agra", "Prayagraj", "Meerut",
                "Bareilly", "Aligarh", "Moradabad", "Saharanpur", "Gorakhpur", "Mathura", "Ayodhya"
        ));
        STATE_DISTRICTS_MAP.put("Uttarakhand", Arrays.asList(
                "Dehradun", "Haridwar", "Roorkee", "Haldwani", "Rishikesh", "Nainital", "Rudrapur", "Kashipur"
        ));
        STATE_DISTRICTS_MAP.put("West Bengal", Arrays.asList(
                "Kolkata", "Howrah", "Durgapur", "Asansol", "Siliguri", "Bardhaman", "Malda", "Kharagpur", "New Town", "Salt Lake"
        ));

        // 8 Union Territories
        STATE_DISTRICTS_MAP.put("Andaman and Nicobar Islands", Arrays.asList(
                "Port Blair", "South Andaman", "North and Middle Andaman", "Nicobar"
        ));
        STATE_DISTRICTS_MAP.put("Chandigarh", Arrays.asList(
                "Chandigarh", "Sector 17", "Manimajra", "Industrial Area"
        ));
        STATE_DISTRICTS_MAP.put("Dadra and Nagar Haveli and Daman and Diu", Arrays.asList(
                "Daman", "Diu", "Silvassa"
        ));
        STATE_DISTRICTS_MAP.put("Delhi", Arrays.asList(
                "Central Delhi", "New Delhi", "South Delhi", "North Delhi", "West Delhi", "East Delhi",
                "South West Delhi", "North West Delhi", "Dwarka", "Rohini", "Vasant Kunj", "Saket", "Connaught Place"
        ));
        STATE_DISTRICTS_MAP.put("Jammu and Kashmir", Arrays.asList(
                "Srinagar", "Jammu", "Anantnag", "Baramulla", "Kathua", "Udhampur", "Pulwama"
        ));
        STATE_DISTRICTS_MAP.put("Ladakh", Arrays.asList(
                "Leh", "Kargil"
        ));
        STATE_DISTRICTS_MAP.put("Lakshadweep", Arrays.asList(
                "Kavaratti", "Agatti", "Amini", "Andrott"
        ));
        STATE_DISTRICTS_MAP.put("Puducherry", Arrays.asList(
                "Puducherry", "Karaikal", "Mahe", "Yanam", "Auroville"
        ));
    }

    public static List<String> getAllStatesAndUTs() {
        return new ArrayList<>(STATE_DISTRICTS_MAP.keySet());
    }

    public static List<String> getCitiesForState(String state) {
        if (state == null) return Collections.emptyList();
        for (Map.Entry<String, List<String>> entry : STATE_DISTRICTS_MAP.entrySet()) {
            if (entry.getKey().equalsIgnoreCase(state.trim())) {
                return entry.getValue();
            }
        }
        return Collections.emptyList();
    }

    public static Map<String, List<String>> getAllLocationData() {
        return Collections.unmodifiableMap(STATE_DISTRICTS_MAP);
    }
}
