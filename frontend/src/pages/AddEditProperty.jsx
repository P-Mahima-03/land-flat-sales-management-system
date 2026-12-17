import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { propertyApi, locationApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { Building2, Layers } from 'lucide-react';

export const AddEditProperty = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [propertyType, setPropertyType] = useState('LAND');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [location, setLocation] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [district, setDistrict] = useState('');
  const [state, setState] = useState('Karnataka');
  const [pinCode, setPinCode] = useState('');

  // States & Cities Master Data
  const [statesList, setStatesList] = useState([]);
  const [citiesList, setCitiesList] = useState([]);

  useEffect(() => {
    const fetchStates = async () => {
      try {
        const res = await locationApi.getStates();
        if (res.success && res.data) {
          setStatesList(res.data);
        }
      } catch (err) {
        console.error('Failed to load states:', err);
      }
    };
    fetchStates();
  }, []);

  useEffect(() => {
    let active = true;
    const fetchCities = async () => {
      if (!state) {
        if (active) setCitiesList([]);
        return;
      }
      try {
        const res = await locationApi.getCities(state);
        if (active && res.success && res.data) {
          setCitiesList(res.data);
        }
      } catch (err) {
        console.error('Failed to load cities for state:', err);
      }
    };
    fetchCities();
    return () => { active = false; };
  }, [state]);

  // Land specific
  const [landArea, setLandArea] = useState('');
  const [areaUnit, setAreaUnit] = useState('SQ_YARDS');
  const [landType, setLandType] = useState('RESIDENTIAL');
  const [roadAccessWidth, setRoadAccessWidth] = useState('30 ft');
  const [landFacing, setLandFacing] = useState('East');
  const [surveyNumber, setSurveyNumber] = useState('');
  const [boundaryWall, setBoundaryWall] = useState(false);
  const [gatedCommunity, setGatedCommunity] = useState(false);
  const [approvalsInfo, setApprovalsInfo] = useState('');

  // Flat specific
  const [apartmentName, setApartmentName] = useState('');
  const [bhk, setBhk] = useState(2);
  const [bathrooms, setBathrooms] = useState(2);
  const [totalAreaSqFt, setTotalAreaSqFt] = useState('');
  const [floorNumber, setFloorNumber] = useState(1);
  const [totalFloors, setTotalFloors] = useState(5);
  const [furnishingStatus, setFurnishingStatus] = useState('SEMI_FURNISHED');
  const [parking, setParking] = useState('COVERED');
  const [maintenanceCharges, setMaintenanceCharges] = useState('');
  const [amenities, setAmenities] = useState('Gymnasium, Swimming Pool, 24/7 Security, Power Backup, Lift, Clubhouse');

  // Files
  const [imageFiles, setImageFiles] = useState([]);
  const [docFile, setDocFile] = useState(null);
  const [docType, setDocType] = useState('TITLE_DEED');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = {
        title,
        description,
        propertyType,
        price: Number(price),
        location,
        address,
        city,
        district,
        state,
        pinCode,
        featured: false,
      };

      if (propertyType === 'LAND') {
        payload.landDetails = {
          landArea: Number(landArea),
          areaUnit,
          pricePerUnit: null,
          landType,
          roadAccessWidth,
          roadAccessType: 'Tar Road',
          facingDirection: landFacing,
          surveyNumber,
          boundaryWall,
          gatedCommunity,
          approvalsInfo,
        };
      } else {
        payload.flatDetails = {
          apartmentName,
          bhk: Number(bhk),
          bathrooms: Number(bathrooms),
          totalAreaSqFt: Number(totalAreaSqFt),
          carpetAreaSqFt: null,
          floorNumber: Number(floorNumber),
          totalFloors: Number(totalFloors),
          furnishingStatus,
          parking,
          facingDirection: 'East',
          balconyCount: 1,
          ageOfProperty: 0,
          maintenanceChargesMonthly: maintenanceCharges ? Number(maintenanceCharges) : null,
          amenities,
        };
      }

      // Create property
      const res = await propertyApi.create(payload);
      if (res.success && res.data) {
        const propId = res.data.id;

        // Upload images if selected
        if (imageFiles.length > 0) {
          const imgFormData = new FormData();
          for (let i = 0; i < imageFiles.length; i++) {
            imgFormData.append('files', imageFiles[i]);
          }
          await propertyApi.uploadImages(propId, imgFormData);
        }

        // Upload doc if selected
        if (docFile) {
          const docFormData = new FormData();
          docFormData.append('file', docFile);
          docFormData.append('documentName', 'Title Deed Certificate');
          docFormData.append('documentType', docType);
          await propertyApi.uploadDocument(propId, docFormData);
        }

        navigate(user?.role === 'ROLE_ADMIN' ? '/admin/dashboard' : '/owner/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Failed to create property');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '40px 0 80px' }}>
      <div className="container" style={{ maxWidth: '840px' }}>
        <div style={{ marginBottom: '28px' }}>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '8px' }}>
            Publish New Property Listing
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>
            List your land plot or apartment with comprehensive specifications, photos, and ownership documents
          </p>
        </div>

        <div className="card" style={{ padding: '36px', background: 'white' }}>
          {error && (
            <div style={{ padding: '12px 16px', background: 'var(--danger-light)', color: 'var(--danger)', borderRadius: 'var(--radius-md)', marginBottom: '24px', fontSize: '0.9rem' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Property Type Toggle */}
            <div style={{ marginBottom: '28px' }}>
              <label className="form-label" style={{ fontSize: '1rem', marginBottom: '10px' }}>Select Property Type</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <button
                  type="button"
                  onClick={() => setPropertyType('LAND')}
                  className={`btn ${propertyType === 'LAND' ? 'btn-primary' : 'btn-outline'}`}
                  style={{ padding: '16px', fontSize: '1.05rem', display: 'flex', gap: '10px' }}
                >
                  <Layers size={22} /> Land / Plot Listing
                </button>
                <button
                  type="button"
                  onClick={() => setPropertyType('FLAT')}
                  className={`btn ${propertyType === 'FLAT' ? 'btn-primary' : 'btn-outline'}`}
                  style={{ padding: '16px', fontSize: '1.05rem', display: 'flex', gap: '10px' }}
                >
                  <Building2 size={22} /> Flat / Apartment Listing
                </button>
              </div>
            </div>

            {/* Basic Info */}
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '16px', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
              1. Basic Information & Location
            </h3>

            <div className="form-group">
              <label className="form-label">Property Title *</label>
              <input
                type="text"
                required
                maxLength={100}
                className="form-control"
                placeholder={propertyType === 'LAND' ? 'e.g. Green Valley Premium Residential Plots' : 'e.g. Emerald Heights 3 BHK Luxury Apartment'}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <span style={{ display: 'block', textAlign: 'right', fontSize: '0.78rem', color: 'var(--text-light)', marginTop: '4px' }}>
                {title.length}/100 characters
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
              <div className="form-group">
                <label className="form-label">Total Price (₹) *</label>
                <input
                  type="number"
                  required
                  className="form-control"
                  placeholder="e.g. 4500000"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Locality / Landmark *</label>
                <input
                  type="text"
                  required
                  className="form-control"
                  placeholder="e.g. Whitefield / Shamshabad / Bandra West"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 1fr', gap: '18px' }}>
              <div className="form-group">
                <label className="form-label">State / Union Territory *</label>
                <select
                  required
                  className="form-control"
                  value={state}
                  onChange={(e) => {
                    setState(e.target.value);
                    setCity('');
                  }}
                >
                  <option value="">Select State or UT</option>
                  {statesList.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">City / Major Town *</label>
                <input
                  type="text"
                  required
                  list="cities-datalist"
                  className="form-control"
                  placeholder="e.g. Bangalore / Mumbai"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
                <datalist id="cities-datalist">
                  {citiesList.map((c, idx) => (
                    <option key={idx} value={c} />
                  ))}
                </datalist>
              </div>

              <div className="form-group">
                <label className="form-label">District</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Bangalore Urban"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '18px' }}>
              <div className="form-group">
                <label className="form-label">Complete Street Address *</label>
                <input
                  type="text"
                  required
                  className="form-control"
                  placeholder="Door/Plot #, Road Name, Sector / Phase"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Postal PIN Code *</label>
                <input
                  type="text"
                  required
                  className="form-control"
                  placeholder="e.g. 560067"
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Detailed Description</label>
              <textarea
                maxLength={500}
                className="form-control"
                rows="4"
                placeholder="Highlight property advantages, connectivity, Vaastu orientation, immediate registration status..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              <span style={{ display: 'block', textAlign: 'right', fontSize: '0.78rem', color: 'var(--text-light)', marginTop: '4px' }}>
                {description.length}/500 characters
              </span>
            </div>

            {/* 2. Type-Specific Details */}
            {propertyType === 'LAND' ? (
              <div style={{ marginTop: '28px' }}>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '16px', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
                  2. Land & Plot Details
                </h3>

                <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr', gap: '16px' }}>
                  <div className="form-group">
                    <label className="form-label">Land Area *</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      className="form-control"
                      placeholder="e.g. 300"
                      value={landArea}
                      onChange={(e) => setLandArea(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Area Unit *</label>
                    <select className="form-control" value={areaUnit} onChange={(e) => setAreaUnit(e.target.value)}>
                      <option value="SQ_YARDS">Sq. Yards</option>
                      <option value="SQ_FT">Sq. Feet</option>
                      <option value="ACRES">Acres</option>
                      <option value="CENTS">Cents</option>
                      <option value="GUNTAS">Guntas</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Land Type *</label>
                    <select className="form-control" value={landType} onChange={(e) => setLandType(e.target.value)}>
                      <option value="RESIDENTIAL">Residential</option>
                      <option value="COMMERCIAL">Commercial</option>
                      <option value="AGRICULTURAL">Agricultural</option>
                      <option value="INDUSTRIAL">Industrial</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
                  <div className="form-group">
                    <label className="form-label">Road Access Width</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. 40 ft road"
                      value={roadAccessWidth}
                      onChange={(e) => setRoadAccessWidth(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Facing Direction</label>
                    <select className="form-control" value={landFacing} onChange={(e) => setLandFacing(e.target.value)}>
                      <option value="East">East</option>
                      <option value="North">North</option>
                      <option value="West">West</option>
                      <option value="South">South</option>
                      <option value="North-East">North-East</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Survey Number</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. 142/3A"
                      value={surveyNumber}
                      onChange={(e) => setSurveyNumber(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Government Approvals / RERA #</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. DTCP Approved, BDA NOC, RERA Registered"
                    value={approvalsInfo}
                    onChange={(e) => setApprovalsInfo(e.target.value)}
                  />
                </div>

                <div style={{ display: 'flex', gap: '24px', margin: '14px 0' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                    <input type="checkbox" checked={boundaryWall} onChange={(e) => setBoundaryWall(e.target.checked)} />
                    <span style={{ fontSize: '0.92rem' }}>Boundary Wall Marked</span>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                    <input type="checkbox" checked={gatedCommunity} onChange={(e) => setGatedCommunity(e.target.checked)} />
                    <span style={{ fontSize: '0.92rem' }}>Gated Layout Community</span>
                  </label>
                </div>
              </div>
            ) : (
              <div style={{ marginTop: '28px' }}>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '16px', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
                  2. Flat & Apartment Details
                </h3>

                <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr', gap: '16px' }}>
                  <div className="form-group">
                    <label className="form-label">Apartment / Project Name *</label>
                    <input
                      type="text"
                      required
                      className="form-control"
                      placeholder="e.g. Emerald Heights"
                      value={apartmentName}
                      onChange={(e) => setApartmentName(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">BHK *</label>
                    <select className="form-control" value={bhk} onChange={(e) => setBhk(e.target.value)}>
                      <option value="1">1 BHK</option>
                      <option value="2">2 BHK</option>
                      <option value="3">3 BHK</option>
                      <option value="4">4 BHK</option>
                      <option value="5">5+ BHK Penthouse</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Bathrooms *</label>
                    <input
                      type="number"
                      required
                      className="form-control"
                      value={bathrooms}
                      onChange={(e) => setBathrooms(e.target.value)}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '16px' }}>
                  <div className="form-group">
                    <label className="form-label">Total Sq. Ft *</label>
                    <input
                      type="number"
                      required
                      className="form-control"
                      placeholder="e.g. 1450"
                      value={totalAreaSqFt}
                      onChange={(e) => setTotalAreaSqFt(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Floor Number</label>
                    <input
                      type="number"
                      className="form-control"
                      value={floorNumber}
                      onChange={(e) => setFloorNumber(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Total Floors</label>
                    <input
                      type="number"
                      className="form-control"
                      value={totalFloors}
                      onChange={(e) => setTotalFloors(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Furnishing</label>
                    <select className="form-control" value={furnishingStatus} onChange={(e) => setFurnishingStatus(e.target.value)}>
                      <option value="UNFURNISHED">Unfurnished</option>
                      <option value="SEMI_FURNISHED">Semi-Furnished</option>
                      <option value="FULLY_FURNISHED">Fully-Furnished</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div className="form-group">
                    <label className="form-label">Parking Type</label>
                    <select className="form-control" value={parking} onChange={(e) => setParking(e.target.value)}>
                      <option value="COVERED">Covered Parking</option>
                      <option value="OPEN">Open Parking</option>
                      <option value="BOTH">Both Covered & Open</option>
                      <option value="NONE">None</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Monthly Maintenance (₹)</label>
                    <input
                      type="number"
                      className="form-control"
                      placeholder="e.g. 3500"
                      value={maintenanceCharges}
                      onChange={(e) => setMaintenanceCharges(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Amenities (comma-separated)</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Gym, Swimming Pool, Lift, Power Backup, 24/7 Security, Clubhouse"
                    value={amenities}
                    onChange={(e) => setAmenities(e.target.value)}
                  />
                </div>
              </div>
            )}

            {/* 3. Photos & Ownership Document Uploads */}
            <div style={{ marginTop: '28px' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '16px', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
                3. Photos & Verified Ownership Documents
              </h3>

              <div className="form-group">
                <label className="form-label">Upload Property Images (Multiple allowed)</label>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  className="form-control"
                  onChange={(e) => setImageFiles(Array.from(e.target.files))}
                />
                <span style={{ fontSize: '0.78rem', color: 'var(--text-light)' }}>
                  {imageFiles.length > 0 ? `${imageFiles.length} file(s) selected` : 'Select JPG, PNG or WEBP photos'}
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Ownership Document (PDF / Image)</label>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,image/*"
                    className="form-control"
                    onChange={(e) => setDocFile(e.target.files[0])}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Document Type</label>
                  <select className="form-control" value={docType} onChange={(e) => setDocType(e.target.value)}>
                    <option value="TITLE_DEED">Title Deed</option>
                    <option value="TAX_RECEIPT">Tax Receipt</option>
                    <option value="KHATA_CERTIFICATE">Khata Certificate</option>
                    <option value="ENCUMBRANCE_CERTIFICATE">Encumbrance Certificate</option>
                    <option value="BUILDING_PLAN">Approved Building Plan</option>
                    <option value="SURVEY_MAP">Survey / Layout Map</option>
                  </select>
                </div>
              </div>
            </div>

            <div style={{ marginTop: '36px', display: 'flex', justifyContent: 'flex-end', gap: '14px' }}>
              <button type="button" onClick={() => navigate(-1)} className="btn btn-outline">
                Cancel
              </button>
              <button type="submit" disabled={loading} className="btn btn-primary btn-lg">
                {loading ? 'Publishing Property...' : 'Submit Property for Listing'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddEditProperty;
