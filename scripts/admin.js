/* --- ELEMENT CONSTANTS --- */

const loginSection = document.getElementById("login-section");
const loginForm = document.getElementById("login-form");
const loginError = document.getElementById("login-error");
const dashboard = document.getElementById("dashboard");
const logoutButton = document.getElementById("logout-button");
const updateForm = document.getElementById("update-form");
const updateStatus = document.getElementById("update-status");
const updateList = document.getElementById("admin-update-list");



/* --- AUTHENTICATION --- */

//check whether admin session already exists and display appropriate section
async function checkLogin() {
  const { data, error } = await supabaseClient.auth.getSession();
  if (error) {
    console.error(error);
    return;
  }

  const loggedIn = !!data.session;
  loginSection.hidden = loggedIn;
  dashboard.hidden = !loggedIn;

  if (loggedIn) {
    displayAdminUpdates();
  }
}


//handle admin login
loginForm.addEventListener("submit", async event => {
  event.preventDefault();

  const email = document.getElementById("admin-email").value;
  const password = document.getElementById("admin-password").value;

  const { error } = await supabaseClient.auth.signInWithPassword({
    email,
    password
  });
  if (error) {
    loginError.textContent = "login failed. please check your credentials!";
    console.error(error);
    return;
  }

  loginForm.reset();
  loginError.textContent = "";

  await checkLogin();
});


//sign out the admin and return to login section
logoutButton.addEventListener("click", async () => {
  const { error } = await supabaseClient.auth.signOut();
  if (error) {
    console.error(error);
    return;
  }

  updateForm.reset();
  await checkLogin();
});



/* --- UPDATES --- */

//retrieve published updates from supabase and display in admin dashboard
async function displayAdminUpdates() {
  const { data, error } = await supabaseClient.from("updates")
    .select("*")
    .order("date", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) {
    console.error(error);
    updateList.textContent = "couldn't load updates :(";
    return;
  }

  updateList.innerHTML = "";

  //create entry for each update and add to dashboard
  data.forEach(update => {
    const entry = document.createElement("article");
    entry.className = "admin-update";
    const date = document.createElement("p");
    date.textContent = update.date;
    const text = document.createElement("p");
    text.textContent = update.text;

    entry.append(date, text);
    updateList.appendChild(entry);
  });
}


//publish new update to supabase db when form is submitted
updateForm.addEventListener("submit", async event => {
  event.preventDefault();

  const date = document.getElementById("update-date").value;
  const text = document.getElementById("update-text").value.trim();

  //make sure both fields contain a value before publishing
  if (!date || !text) return;

  const { error } = await supabaseClient
    .from("updates")
    .insert([{ date, text }]);
  if (error) {
    updateStatus.textContent = "couldn't publish update :(";
    console.error(error);
    return;
  }

  updateStatus.textContent = "update published!";
  updateForm.reset();

  //refresh displayed updates to include newly published entry
  await displayAdminUpdates();
});



/* --- SESSION LISTENER --- */

//listen for authentication changes and update visible sections accordingly
supabaseClient.auth.onAuthStateChange((event, session) => {
  if (event === "SIGNED_IN" || event === "SIGNED_OUT") {
    loginSection.hidden = !!session;
    dashboard.hidden = !session;
    if (session) {
      displayAdminUpdates();
    }
  }
});
checkLogin();
