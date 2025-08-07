let data = [];

async function fetchData() {
  const res = await fetch('/api/data');
  data = await res.json();

  const uniqueBoomLengths = [...new Set(data.map(d => d['Boom Length (m)']))].sort((a, b) => a - b);
  const dropdown1 = document.getElementById('dropdown1');
  dropdown1.innerHTML = '<option value="">--Select Boom Length--</option>';
  uniqueBoomLengths.forEach(val => {
    dropdown1.innerHTML += `<option value="${val}">${val}</option>`;
  });

  const dropdown3 = document.getElementById('dropdown3');
  const dropdown4 = document.getElementById('dropdown4');
  dropdown3.innerHTML = '<option>--Pitch--</option>';
  dropdown4.innerHTML = '<option>--Roll--</option>';

  [...new Set(data.map(d => d['Pitch (deg)']))].forEach(val => {
    dropdown3.innerHTML += `<option value="${val}">${val}</option>`;
  });
  [...new Set(data.map(d => d['Roll (deg)']))].forEach(val => {
    dropdown4.innerHTML += `<option value="${val}">${val}</option>`;
  });
}

function filterSecond() {
  const val = document.getElementById('dropdown1').value;
  const filtered = data.filter(d => d['Boom Length (m)'] == val);
  const dropdown2 = document.getElementById('dropdown2');
  dropdown2.innerHTML = '<option>--Radius--</option>';
  [...new Set(filtered.map(d => d['Radius (m)']))].sort((a, b) => a - b).forEach(val => {
    dropdown2.innerHTML += `<option value="${val}">${val}</option>`;
  });

  // Also load dropdown5 with sorted articulation angles
  const dropdown5 = document.getElementById('dropdown5');
  dropdown5.innerHTML = '<option>--Articulation--</option>';
  [...new Set(filtered.map(d => d['Articulation Angle (deg)']))].sort((a, b) => a - b).forEach(val => {
    dropdown5.innerHTML += `<option value="${val}">${val}</option>`;
  });
}

document.getElementById('manualInput').addEventListener('input', showOutput);
document.getElementById('dropdown5').addEventListener('change', showOutput);

function showDiagram() {
  document.getElementById('diagram-section').style.display = 'block';
}

function showOutput() {
  const boom = +document.getElementById('dropdown1').value;
  const radius = +document.getElementById('dropdown2').value;
  const pitch = +document.getElementById('dropdown3').value;
  const roll = +document.getElementById('dropdown4').value;
  const articulation = +document.getElementById('dropdown5').value;

  const result = data.find(d =>
    d['Boom Length (m)'] === boom &&
    d['Radius (m)'] === radius &&
    d['Pitch (deg)'] === pitch &&
    d['Roll (deg)'] === roll &&
    d['Articulation Angle (deg)'] === articulation
  );

  if (!result) return;

  const minAxle = result['Min Front Axle Load (kg)'];
  const maxAxle = result['Max Front Axle Load (kg)'];

  const columnsText = `
    Rated Capacity: ${result['Rated Capacity (kg)']} kg<br>
    Min Axle Load: ${minAxle} kg<br>
    Max Axle Load: ${maxAxle} kg<br>
    Boom Angle: ${result['Boom Angle (deg)']} deg
  `;

  let formulaResult = null;
  if (articulation === -40 || articulation === 40) {
    formulaResult = minAxle + maxAxle + ((minAxle * (pitch * 1000)) / 3380);
  } else if (articulation === -10 || articulation === 10) {
    formulaResult = minAxle + maxAxle + ((minAxle * (pitch * 1000)) / 4531);
  } else if (articulation === 0) {
    formulaResult = minAxle + maxAxle + ((minAxle * (pitch * 1000)) / 4800);
  }

  document.getElementById('columnsData').innerHTML = columnsText;
  document.getElementById('formulaResult').innerHTML = `<strong>Calculated Result:</strong> ${formulaResult?.toFixed(2) ?? 'N/A'}`;
}

fetchData();
