/*
  Client‑side logic for the Program Finder web app.
  Provides search and filtering on the sample data defined in data.js and
  renders the results into cards.

  The script populates country and province drop‑downs based on unique values
  in the data and updates the results whenever the user interacts with
  controls.
*/

(() => {
  /**
   * Utility function to deduplicate an array.
   * @param {Array<T>} arr
   * @returns {Array<T>}
   */
  function unique(arr) {
    return Array.from(new Set(arr));
  }

  /**
   * Populate select options based on values from program data.
   * @param {string} field - field name from program objects (e.g., 'country').
   * @param {HTMLSelectElement} selectEl - select element to populate.
   */
  function populateSelectOptions(field, selectEl) {
    const values = programs.map((p) => p[field]).filter(Boolean);
    const options = unique(values).sort();
    options.forEach((val) => {
      const opt = document.createElement('option');
      opt.value = val;
      opt.textContent = val;
      selectEl.appendChild(opt);
    });
  }

  /**
   * Format a number as a currency string (CAD).
   * @param {number} amount
   * @returns {string}
   */
  function formatCurrency(amount) {
    return new Intl.NumberFormat('en-CA', {
      style: 'currency',
      currency: 'CAD',
      maximumFractionDigits: 0,
    }).format(amount);
  }

  /**
   * Filter programs based on current UI state.
   * @returns {Array<any>}
   */
  function filterPrograms() {
    const searchQuery = searchInput.value.trim().toLowerCase();
    const countryVal = countrySelect.value;
    const provinceVal = provinceSelect.value;
    const levelVal = levelSelect.value;
    const tuitionLimit = parseInt(tuitionRange.value, 10);

    return programs.filter((p) => {
      const matchesQuery =
        searchQuery === '' ||
        [p.programName, p.institution, p.city]
          .join(' ')
          .toLowerCase()
          .includes(searchQuery);
      const matchesCountry = !countryVal || p.country === countryVal;
      const matchesProvince = !provinceVal || p.province === provinceVal;
      const matchesLevel = !levelVal || p.level === levelVal;
      const matchesTuition = isNaN(tuitionLimit) || p.tuition <= tuitionLimit;
      return (
        matchesQuery &&
        matchesCountry &&
        matchesProvince &&
        matchesLevel &&
        matchesTuition
      );
    });
  }

  /**
   * Render program cards into the results container.
   * @param {Array<any>} list
   */
  function renderResults(list) {
    resultsEl.innerHTML = '';
    if (list.length === 0) {
      const emptyMsg = document.createElement('p');
      emptyMsg.textContent = 'No programs match your criteria.';
      emptyMsg.style.fontStyle = 'italic';
      resultsEl.appendChild(emptyMsg);
      return;
    }
    list.forEach((p) => {
      const card = document.createElement('div');
      card.className = 'card';

      const title = document.createElement('h2');
      title.textContent = p.programName;
      card.appendChild(title);

      const school = document.createElement('div');
      school.className = 'school';
      school.textContent = p.institution;
      card.appendChild(school);

      const location = document.createElement('div');
      location.className = 'location';
      location.textContent = `${p.city}, ${p.province}, ${p.country}`;
      card.appendChild(location);

      const summary = document.createElement('div');
      summary.className = 'summary';
      summary.textContent = p.summary;
      card.appendChild(summary);

      const meta = document.createElement('div');
      meta.className = 'meta';
      meta.textContent = `Duration: ${p.duration} \u2013 Tuition: ${formatCurrency(
        p.tuition
      )}`;
      card.appendChild(meta);

      const requirements = document.createElement('div');
      requirements.className = 'requirements';
      requirements.textContent = `Requirements: ${p.requirements}`;
      card.appendChild(requirements);

      const actions = document.createElement('div');
      actions.className = 'actions';
      const programLink = document.createElement('a');
      programLink.href = p.programLink;
      programLink.target = '_blank';
      programLink.rel = 'noopener noreferrer';
      programLink.textContent = 'Program';
      actions.appendChild(programLink);
      const applyLink = document.createElement('a');
      applyLink.href = p.applyLink;
      applyLink.target = '_blank';
      applyLink.rel = 'noopener noreferrer';
      applyLink.textContent = 'Apply';
      actions.appendChild(applyLink);
      const schoolLink = document.createElement('a');
      schoolLink.href = p.schoolLink;
      schoolLink.target = '_blank';
      schoolLink.rel = 'noopener noreferrer';
      schoolLink.textContent = 'School';
      actions.appendChild(schoolLink);
      card.appendChild(actions);

      resultsEl.appendChild(card);
    });
  }

  /**
   * Update results when controls change.
   */
  function update() {
    const filtered = filterPrograms();
    renderResults(filtered);
  }

  // Grabbing DOM elements
  const searchInput = document.getElementById('search');
  const countrySelect = document.getElementById('country');
  const provinceSelect = document.getElementById('province');
  const levelSelect = document.getElementById('level');
  const tuitionRange = document.getElementById('tuitionRange');
  const tuitionValue = document.getElementById('tuitionValue');
  const resultsEl = document.getElementById('results');

  // Populate dropdowns for country and province based on the data
  populateSelectOptions('country', countrySelect);
  populateSelectOptions('province', provinceSelect);

  // Update tuition value display initially and on change
  tuitionValue.textContent = `Up to ${formatCurrency(tuitionRange.value)}`;
  tuitionRange.addEventListener('input', () => {
    tuitionValue.textContent = `Up to ${formatCurrency(tuitionRange.value)}`;
    update();
  });

  // Event listeners for controls
  searchInput.addEventListener('input', update);
  countrySelect.addEventListener('change', update);
  provinceSelect.addEventListener('change', update);
  levelSelect.addEventListener('change', update);

  // Set current year in footer
  document.getElementById('year').textContent = new Date().getFullYear();

  // Initial render
  update();
})();