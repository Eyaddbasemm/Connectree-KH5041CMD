import Countdown from './Countdown'

const steps = [
  ['1', 'Create your profile', 'Pick your preferred cause, city, and weekly availability so Connectree can match you with open programs.'],
  ['2', 'Apply to verified NGOs', 'Every NGO is reviewed by an admin before its programs appear publicly, keeping opportunities trustworthy.'],
  ['3', 'Log and verify hours', 'Once accepted, record your volunteer hours and have the NGO verify your contribution directly on the platform.']
]

const causes = [
  ['Environment', 'Tree planting, cleanups, and urban greening projects across Egypt.'],
  ['Education', 'Tutoring, literacy clubs, and after-school workshops for youth.'],
  ['Community', 'Food drives, neighborhood support, and local charity events.'],
  ['Healthcare', 'Blood donation drives, awareness campaigns, and clinic support.']
]

export default function Landing({ goSignup, goLogin, goCountdown }) {
  return (
    <div>
      <section className="hero-section p-4 p-md-5 mb-5 shadow-sm">
        <div className="row align-items-center g-4">
          <div className="col-lg-7">
            <span className="badge bg-light text-success mb-3">Verified NGOs · Real Community Impact</span>
            <h1 className="display-5 fw-bold mb-3">Find volunteer programs that actually fit your schedule.</h1>
            <p className="lead mb-4 opacity-90">
              Connectree brings volunteers and admin-verified NGOs together in one place — browse open programs, get personalized recommendations, and track verified service hours.
            </p>
            <div className="d-flex flex-wrap gap-2">
              <button className="btn btn-light btn-lg text-success fw-semibold" onClick={goSignup}>Get Started</button>
              <button className="btn btn-outline-light btn-lg" onClick={goLogin}>Log in</button>
            </div>
          </div>
          <div className="col-lg-5">
            <div className="card border-0 text-dark shadow p-4">
              <h2 className="h5 text-success mb-3">Built for every role</h2>
              <div className="mb-3">
                <strong>Volunteers</strong>
                <p className="small text-secondary mb-0">Filter programs, get cause-based recommendations, apply in one click, and log service hours.</p>
              </div>
              <div className="mb-3">
                <strong>NGOs</strong>
                <p className="small text-secondary mb-0">Post programs, manage capacity, review applicants, and verify volunteer hours.</p>
              </div>
              <div>
                <strong>Admins</strong>
                <p className="small text-secondary mb-0">Review and approve NGO verification applications to keep the directory safe.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mb-5">
        <div className="mb-3">
          <h2 className="h3 mb-1">How Connectree works</h2>
          <p className="text-secondary">From signing up to verified volunteer hours in three simple steps.</p>
        </div>
        <div className="row g-3">
          {steps.map(([num, title, text]) => (
            <div key={num} className="col-md-4">
              <div className="card h-100 border-0 shadow-sm p-4 lift">
                <div className="step-badge mb-3">{num}</div>
                <h3 className="h5">{title}</h3>
                <p className="text-secondary mb-0">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mb-5">
        <div className="mb-3">
          <h2 className="h3 mb-1">Causes we support</h2>
          <p className="text-secondary">Choose a preferred cause when you sign up to unlock personalized matches.</p>
        </div>
        <div className="row g-3">
          {causes.map(([name, desc]) => (
            <div key={name} className="col-sm-6 col-lg-3">
              <div className="card h-100 border-0 shadow-sm p-3 lift">
                <h3 className="h6 text-success fw-bold">{name}</h3>
                <p className="small text-secondary mb-0">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mb-3">
        <Countdown compact />
        <div className="text-end mt-2">
          <button className="btn btn-link btn-sm text-success" onClick={goCountdown}>Open full countdown page</button>
        </div>
      </section>
    </div>
  )
}
