export default function AddOfficeClerkWindow({ availableOfficeClerkPool, formatMoney, onHire }) {
  return (
    <>
      <h3 className="vehicle-list-title">Office Clerk Candidates</h3>
      {availableOfficeClerkPool.length === 0 ? (
        <p className="empty-text">All office clerks are already hired.</p>
      ) : (
        <div className="office-staff-grid">
          {availableOfficeClerkPool.map((clerk) => (
            <article key={clerk.name} className="vehicle-card staff-card">
              <img src={clerk.photourl} alt={`${clerk.name} portrait`} className="staff-avatar" />
              <div className="staff-card-content">
                <strong>{clerk.name}</strong>
                <span>Age: {clerk.age}</span>
                <span>Accounting: {clerk.accounting}</span>
                <span>Communication: {clerk.communication}</span>
                <span>Skill: {clerk.skill}</span>
                <span>Salary: {formatMoney(clerk.salaryDemand)}</span>
                <button type="button" className="primary-btn" onClick={() => onHire('officeClerk', clerk.name)}>
                  Hire Office Clerk
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  )
}
