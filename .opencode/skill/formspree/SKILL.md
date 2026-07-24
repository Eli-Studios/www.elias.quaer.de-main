# Formspree Contact Form Implementation Skill

## Description
Implements a working HTML contact form using Formspree. Covers prerequisites, basic HTML form setup, optional AJAX submission, validation rules, and testing.

## Usage
Use when the user wants to implement a working HTML contact form using Formspree. Covers prerequisites, basic HTML form, optional AJAX submission, validation rules, and testing.

## Instructions

### Prerequisites
- User must have a Formspree account at https://formspree.io
- User must have created a form in the Formspree dashboard
- User must have their Form ID (found in the Integration tab)

### Step 1 — Basic HTML Form (No JavaScript Required)
Use this template. Replace `YOURFORMID` with the real Form ID.

```html
<form action="https://formspree.io/f/YOURFORMID" method="POST">
  <label>Name
    <input type="text" name="name">
  </label>
  <label>Email
    <input type="email" name="email">
  </label>
  <label>Message
    <textarea name="message"></textarea>
  </label>
  <button type="submit">Send</button>
</form>
```

**Rules:**
- `action` must be: `https://formspree.io/f/YOURFORMID`
- `method` must be: `POST`
- Every input field **MUST** have a `name` attribute
- Do NOT change the Formspree endpoint URL format
- Do NOT use `method="GET"`
- Do NOT omit `name` attributes from inputs
- Do NOT invent Formspree API endpoints or parameters
- Do NOT hardcode email addresses in the HTML form

### Step 2 — AJAX / No Page Reload (Optional)
Use the `@formspree/ajax` library for AJAX submission. Do NOT write custom `fetch()` calls to Formspree endpoints unless the user specifically requests it.

Via CDN (no build step needed):
```html
<script src="https://unpkg.com/@formspree/ajax/dist/formspree-ajax.umd.js"></script>
<script>
  window.formspree('initForm', {
    formElement: '#my-form',
    formId: 'YOURFORMID',
  });
</script>
```

### Step 3 — Validation
- Use `type="email"` for email fields so browsers validate format
- Formspree validates on the server side as well
- Do NOT add custom server-side logic — Formspree handles it

### Step 5 — What NOT To Do
- Do NOT change the action URL format
- Do NOT use `method="GET"`
- Do NOT omit `name` attributes from inputs
- Do NOT invent Formspree API endpoints or parameters
- Do NOT hardcode email addresses in the HTML form

### Step 6 — Testing
- Submit the form once after setup
- Check the email inbox associated with the Formspree account
- Check the Formspree dashboard for submissions

## References
- Formspree Help Docs: https://help.formspree.io
- Browse all sections: https://help.formspree.io/sections