import './Contact.css';

export default function Contact() {
  return (
    <div className="contact-page">
      <section className="contact-intro">
        <span className="contact-label">CONTACT US</span>
        <h1>We’re here to support you.</h1>
        <p>
          Have a question about a course or your learning journey?
          We’d love to hear from you.
        </p>
        <p>
          Share your details and tell us how we can help.
        </p>
      </section>

      <section className="contact-card">
        <h2>Send us a message</h2>

        <form className="contact-form">
          <label htmlFor="contact-name">Full name</label>
          <input id="contact-name" name="name" type="text" placeholder="Your name" />

          <label htmlFor="contact-phone">Phone number</label>
          <input id="contact-phone" name="phone" type="tel" placeholder="Your phone number" />

          <label htmlFor="contact-email">Email address</label>
          <input id="contact-email" name="email" type="email" placeholder="Your email address" />

          <label htmlFor="contact-comment">Comment</label>
          <textarea id="contact-comment" name="comment" rows="5" placeholder="How can we help?" />

          <button className="contact-submit" type="button">Send message</button>
          <small>Message submission is not available yet.</small>
        </form>
      </section>
    </div>
  );
}