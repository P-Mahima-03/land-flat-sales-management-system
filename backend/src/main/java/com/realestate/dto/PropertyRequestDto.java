package com.realestate.dto;

import com.realestate.enums.PropertyType;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;
import java.util.List;

public class PropertyRequestDto {

    @NotBlank(message = "Property title is required")
    @Size(max = 200)
    private String title;

    private String description;

    @NotNull(message = "Property type is required")
    private PropertyType propertyType;

    @NotNull(message = "Price is required")
    @Positive(message = "Price must be positive")
    @Digits(integer = 12, fraction = 2)
    private BigDecimal price;

    @NotBlank(message = "Location/City is required")
    @Size(max = 100)
    private String location;

    @NotBlank(message = "Complete address is required")
    @Size(max = 255)
    private String address;

    @Size(max = 100)
    private String city;
    @Size(max = 100)
    private String district;
    @Size(max = 100)
    private String state;
    @Size(max = 20)
    private String pinCode;
    private boolean featured;

    @Valid
    private LandDetailsDto landDetails;

    @Valid
    private FlatDetailsDto flatDetails;

    private List<String> imageUrls;

    public PropertyRequestDto() {}

    // Getters and Setters
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public PropertyType getPropertyType() { return propertyType; }
    public void setPropertyType(PropertyType propertyType) { this.propertyType = propertyType; }

    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public String getDistrict() { return district; }
    public void setDistrict(String district) { this.district = district; }

    public String getState() { return state; }
    public void setState(String state) { this.state = state; }

    public String getPinCode() { return pinCode; }
    public void setPinCode(String pinCode) { this.pinCode = pinCode; }

    public boolean isFeatured() { return featured; }
    public void setFeatured(boolean featured) { this.featured = featured; }

    public LandDetailsDto getLandDetails() { return landDetails; }
    public void setLandDetails(LandDetailsDto landDetails) { this.landDetails = landDetails; }

    public FlatDetailsDto getFlatDetails() { return flatDetails; }
    public void setFlatDetails(FlatDetailsDto flatDetails) { this.flatDetails = flatDetails; }

    public List<String> getImageUrls() { return imageUrls; }
    public void setImageUrls(List<String> imageUrls) { this.imageUrls = imageUrls; }
}
