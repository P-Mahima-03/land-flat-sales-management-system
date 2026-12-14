import React, { useState } from 'react';
import { CheckCircle2, Calendar, Building2, FileCheck2, ArrowRight, ShieldCheck } from 'lucide-react';
import { registrationApi } from '../api/endpoints';

export const STAGES = [
  { id: 'STAGE_1_BOOKING_CONFIRMED', num: 1, title: 'Booking Confirmed', desc: 'Token advance received and property deal confirmed by owner.' },
  { id: 'STAGE_2_INITIAL_DOC_VERIFICATION', num: 2, title: 'Initial Document Verification', desc: 'Title deed, tax receipts, and encumbrance certificates verified.' },
  { id: 'STAGE_3_BUYER_SELLER_VERIFICATION', num: 3, title: 'Buyer & Seller Details Verification', desc: 'PAN, Aadhaar, legal identity and background checks performed.' },
  { id: 'STAGE_4_DOCUMENT_COLLECTION', num: 4, title: 'Required Document Collection', desc: 'Draft sale deed, stamp duty computation, and NOCs prepared.' },
  { id: 'STAGE_5_APPOINTMENT_SCHEDULED', num: 5, title: 'Appointment Scheduled', desc: 'Slot booked at Sub-Registrar Office for registration.' },
  { id: 'STAGE_6_PROCESS_IN_PROGRESS', num: 6, title: 'Registration in Progress', desc: 'Biometric verification, signatures, and government stamping underway.' },
  { id: 'STAGE_7_COMPLETED', num: 7, title: 'Registration Completed', desc: 'Official registered deed issued. Property ownership transferred.' }
];

export const RegistrationTimeline = ({ tracking, canUpdate = false, onUpdated }) => {
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [selectedStage, setSelectedStage] = useState(tracking?.currentStage || STAGES[0].id);
  const [remarks, setRemarks] = useState('');
  const [appointmentDate, setAppointmentDate] = useState(tracking?.appointmentDate || '');
  const [subRegistrarOffice, setSubRegistrarOffice] = useState(tracking?.subRegistrarOffice || '');
  const [registrationNumber, setRegistrationNumber] = useState(tracking?.registrationNumber || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const currentStageNum = tracking?.currentStageNumber || 1;

  const handleAdvanceStage = async (e) => {
    e.preventDefault();
    if (!tracking?.bookingId) return;
    setLoading(true);
    setError('');
    try {
      const res = await registrationApi.updateStage(tracking.bookingId, {
        stage: selectedStage,
        remarks,
        appointmentDate: appointmentDate || null,
        subRegistrarOffice: subRegistrarOffice || null,
        registrationNumber: registrationNumber || null,
      });
      if (res.success) {
        setShowUpdateModal(false);
        if (onUpdated) onUpdated(res.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to update registration stage');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ background: 'white', borderRadius: 'var(--radius-lg)', padding: '28px', border: '1px solid var(--border)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FileCheck2 size={24} style={{ color: 'var(--accent)' }} />
            Property Registration Progress
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '4px' }}>
            Reference: <strong style={{ color: 'var(--text-main)' }}>{tracking?.bookingReference}</strong> &bull; Current Stage: <span className="badge badge-under-offer">Stage {currentStageNum}: {tracking?.currentStageDisplayName}</span>
          </p>
        </div>

        {canUpdate && currentStageNum < 7 && (
          <button onClick={() => setShowUpdateModal(true)} className="btn btn-primary btn-sm">
            Update Registration Stage <ArrowRight size={16} />
          </button>
        )}
      </div>

      {/* Appointment & Registrar Office Cards if available */}
      {(tracking?.appointmentDate || tracking?.subRegistrarOffice || tracking?.registrationNumber) && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px',
          padding: '16px',
          backgroundColor: '#F8FAFC',
          borderRadius: 'var(--radius-md)',
          marginBottom: '28px',
          border: '1px solid var(--border)'
        }}>
          {tracking?.appointmentDate && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ padding: '8px', background: 'var(--primary-light)', color: 'var(--primary)', borderRadius: 'var(--radius-md)' }}>
                <Calendar size={20} />
              </div>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-light)', textTransform: 'uppercase', display: 'block' }}>Appointment Date</span>
                <strong style={{ fontSize: '0.95rem' }}>{tracking.appointmentDate}</strong>
              </div>
            </div>
          )}

          {tracking?.subRegistrarOffice && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ padding: '8px', background: 'var(--primary-light)', color: 'var(--primary)', borderRadius: 'var(--radius-md)' }}>
                <Building2 size={20} />
              </div>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-light)', textTransform: 'uppercase', display: 'block' }}>Sub-Registrar Office</span>
                <strong style={{ fontSize: '0.9rem' }}>{tracking.subRegistrarOffice}</strong>
              </div>
            </div>
          )}

          {tracking?.registrationNumber && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ padding: '8px', background: 'var(--success-light)', color: 'var(--success)', borderRadius: 'var(--radius-md)' }}>
                <ShieldCheck size={20} />
              </div>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-light)', textTransform: 'uppercase', display: 'block' }}>Registration Doc #</span>
                <strong style={{ fontSize: '0.95rem' }}>{tracking.registrationNumber}</strong>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 7-Stage Visual Timeline */}
      <div className="timeline">
        {STAGES.map((s) => {
          const isCompleted = s.num < currentStageNum;
          const isActive = s.num === currentStageNum;
          const isPending = s.num > currentStageNum;

          // Find if there is specific history remark for this stage
          const historyEntry = tracking?.histories?.find((h) => h.stage === s.id);

          return (
            <div
              key={s.id}
              className={`timeline-step ${isCompleted ? 'completed' : ''} ${isActive ? 'active' : ''}`}
            >
              <div className="timeline-dot">
                {isCompleted ? <CheckCircle2 size={22} /> : s.num}
              </div>

              <div className="timeline-content" style={{ borderColor: isActive ? 'var(--accent)' : 'var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <h4 className="timeline-title" style={{ color: isActive ? 'var(--accent)' : isCompleted ? 'var(--success)' : 'var(--text-main)' }}>
                    Stage {s.num}: {s.title}
                  </h4>
                  {isActive && <span className="badge badge-under-offer">In Progress</span>}
                  {isCompleted && <span className="badge badge-available">Done</span>}
                  {isPending && <span className="badge" style={{ background: '#F1F5F9', color: '#64748B' }}>Pending</span>}
                </div>
                <p className="timeline-desc">{s.desc}</p>

                {historyEntry && (
                  <div style={{
                    marginTop: '10px',
                    padding: '8px 12px',
                    backgroundColor: '#F8FAFC',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.82rem',
                    color: 'var(--text-main)',
                    borderLeft: '3px solid var(--accent)'
                  }}>
                    <strong>Remarks:</strong> {historyEntry.remarks}
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-light)', marginTop: '4px' }}>
                      Updated by {historyEntry.updatedBy?.fullName || 'System'} on {new Date(historyEntry.timestamp).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Update Stage Modal */}
      {showUpdateModal && (
        <div className="modal-overlay" onClick={() => setShowUpdateModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Update Property Registration Stage</h3>
              <button onClick={() => setShowUpdateModal(false)} className="btn btn-sm">&times;</button>
            </div>
            <form onSubmit={handleAdvanceStage}>
              <div className="modal-body">
                {error && <div style={{ color: 'var(--danger)', marginBottom: '14px', fontSize: '0.9rem' }}>{error}</div>}

                <div className="form-group">
                  <label className="form-label">Select Next Stage</label>
                  <select
                    className="form-control"
                    value={selectedStage}
                    onChange={(e) => setSelectedStage(e.target.value)}
                  >
                    {STAGES.map((s) => (
                      <option key={s.id} value={s.id} disabled={s.num < currentStageNum}>
                        Stage {s.num}: {s.title} {s.num < currentStageNum ? '(Already completed)' : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Appointment Date (Sub-Registrar office)</label>
                  <input
                    type="date"
                    className="form-control"
                    value={appointmentDate}
                    onChange={(e) => setAppointmentDate(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Sub-Registrar Office Name & City</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Sub-Registrar Office, Whitefield, Bangalore"
                    value={subRegistrarOffice}
                    onChange={(e) => setSubRegistrarOffice(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Registration / Deed Number (if issued)</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. DOC-2026/89445"
                    value={registrationNumber}
                    onChange={(e) => setRegistrationNumber(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Stage Update Remarks / Instructions to Buyer</label>
                  <textarea
                    className="form-control"
                    rows="3"
                    placeholder="e.g. Document verification completed. Please bring original Aadhaar and PAN card for registration on scheduled date."
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" onClick={() => setShowUpdateModal(false)} className="btn btn-outline btn-sm">
                  Cancel
                </button>
                <button type="submit" disabled={loading} className="btn btn-primary btn-sm">
                  {loading ? 'Saving...' : 'Save Stage Update'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RegistrationTimeline;
