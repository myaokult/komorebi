const updateList = document.getElementById("update-list");



/* --- UPDATE DISPLAY --- */

//retrieve published updates from supabase and display in homepage
async function displayUpdates() {
  const { data, error } = await supabaseClient.from("updates")
    .select("date, text")
    .order("date", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) {
    updateList.textContent = "couldn't load updates :(";
    console.error(error);
    return;
  }

  updateList.innerHTML = "";

  //display placeholder msg if no published updates
  if (data.length === 0) {
    updateList.textContent = "nothing here yet... stay tuned!";
    return;
  }

  //create entry for each update and add to homepage
  data.forEach(update => {
    const entry = document.createElement("article");
    entry.className = "update-entry";
    const date = document.createElement("p");
    date.className = "update-date";
    date.textContent = update.date;
    const text = document.createElement("p");
    text.className = "update-text";
    text.textContent = update.text;

    entry.append(date, text);
    updateList.appendChild(entry);
  });
}
displayUpdates();
