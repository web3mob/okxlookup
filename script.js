let dataTable;

document.addEventListener('DOMContentLoaded', function() {
    initEvents();
    
    console.log(`Loaded ${tokensData.length} tokens from tokens.js`);

    dataTable = $('#tokenTable').DataTable({
        language: {
            search: "Search:",
            lengthMenu: "Show _MENU_ tokens",
            info: "Showing _START_ to _END_ of _TOTAL_ tokens",
            infoEmpty: "Showing 0 to 0 of 0 tokens",
            infoFiltered: "(filtered from _MAX_ tokens)",
            zeroRecords: "No tokens found",
            paginate: {
                first: "First",
                last: "Last",
                next: "Next",
                previous: "Previous"
            }
        },
        columns: [
            { data: 'Symbol' },
            { data: 'CA' },
            { data: 'Chain' },
            { 
                data: 'Group',
                render: function(data) {
                    let badgeClass = 'badge-unknown';
                    if (data === 'Group1') badgeClass = 'badge-group1';
                    else if (data === 'Group2') badgeClass = 'badge-group2';
                    return `<span class="badge ${badgeClass}">${data || 'Unknown'}</span>`;
                }
            },
            {
                data: null,
                render: function(data) {
                    return `<button class="btn btn-sm btn-primary lookup-btn" data-ca="${data.CA}">
                              <i class="bi bi-search"></i>
                            </button>`;
                }
            }
        ],
        pageLength: 25,
        dom: '<"row"<"col-sm-12 col-md-6"l><"col-sm-12 col-md-6"f>>rt<"row"<"col-sm-12 col-md-6"i><"col-sm-12 col-md-6"p>>',
    });

    $('#tokenTable').on('click', '.lookup-btn', function() {
        const ca = $(this).data('ca');
        $('#contractInput').val(ca);
        lookupToken();
        document.getElementById('token-lookup').scrollIntoView({ behavior: 'smooth' });
    });
    
    console.log("DOM loaded, displaying data...");
    updateUI();
});

function initEvents() {
    document.getElementById('chainFilter').addEventListener('change', applyTableFilters);
    document.getElementById('groupFilter').addEventListener('change', applyTableFilters);
}

function updateUI() {
    updateDataStats();
    updateTokenTable();
    updateFilters();
    showLoading(false);
}

function updateDataStats() {
    document.getElementById('tokenCount').textContent = tokensData.length;
    
    const groups = {};
    tokensData.forEach(token => {
        const group = token.Group || 'Unknown';
        groups[group] = (groups[group] || 0) + 1;
    });
    
    let groupStats = '';
    for (const [group, count] of Object.entries(groups)) {
        groupStats += `<span class="badge ${group === 'Group1' ? 'badge-group1' : group === 'Group2' ? 'badge-group2' : 'badge-unknown'}">${group}: ${count}</span> `;
    }
    
    document.getElementById('groupStats').innerHTML = groupStats;
    document.getElementById('dataInfo').classList.remove('d-none');
}

function updateTokenTable() {
    dataTable.clear();
    dataTable.rows.add(tokensData);
    dataTable.draw();
}

function updateFilters() {
    const chains = [...new Set(tokensData.map(token => token.Chain))].sort();
    const groups = [...new Set(tokensData.map(token => token.Group))].sort();
    
    const chainFilter = document.getElementById('chainFilter');
    chainFilter.innerHTML = '<option value="">All Chains</option>';
    chains.forEach(chain => {
        if (chain) {
            chainFilter.innerHTML += `<option value="${chain}">${chain}</option>`;
        }
    });
    
    const groupFilter = document.getElementById('groupFilter');
    groupFilter.innerHTML = '<option value="">All Groups</option>';
    groups.forEach(group => {
        if (group) {
            groupFilter.innerHTML += `<option value="${group}">${group}</option>`;
        }
    });
}

function applyTableFilters() {
    const chainFilter = document.getElementById('chainFilter').value;
    const groupFilter = document.getElementById('groupFilter').value;
    
    $.fn.dataTable.ext.search.push(function(settings, data, dataIndex) {
        const token = tokensData[dataIndex];
        const chainMatch = !chainFilter || token.Chain === chainFilter;
        const groupMatch = !groupFilter || token.Group === groupFilter;
        return chainMatch && groupMatch;
    });
    
    dataTable.draw();
    
    $.fn.dataTable.ext.search.pop();
}

function lookupToken() {
    const ca = document.getElementById('contractInput').value.trim();
    if (!ca) return;
    
    const token = tokensData.find(t => t.CA.toLowerCase() === ca.toLowerCase());
    
    if (token) {
        document.getElementById('resultSymbol').textContent = token.Symbol;
        document.getElementById('resultChain').textContent = token.Chain;
        document.getElementById('resultGroup').textContent = token.Group;
    } else {
        document.getElementById('resultSymbol').textContent = 'None';
        document.getElementById('resultChain').textContent = 'None';
        document.getElementById('resultGroup').textContent = 'Guest';
    }
}

function updateToken1Info() {
    const ca = document.getElementById('contract1Input').value.trim();
    if (!ca) return;
    
    const token = tokensData.find(t => t.CA.toLowerCase() === ca.toLowerCase());
    
    if (token) {
        document.getElementById('token1Symbol').textContent = token.Symbol;
        document.getElementById('token1Chain').textContent = token.Chain;
        document.getElementById('token1Group').textContent = token.Group;
    } else {
        document.getElementById('token1Symbol').textContent = 'None';
        document.getElementById('token1Chain').textContent = 'None';
        document.getElementById('token1Group').textContent = 'Guest';
    }
}

function updateToken2Info() {
    const ca = document.getElementById('contract2Input').value.trim();
    if (!ca) return;
    
    const token = tokensData.find(t => t.CA.toLowerCase() === ca.toLowerCase());
    
    if (token) {
        document.getElementById('token2Symbol').textContent = token.Symbol;
        document.getElementById('token2Chain').textContent = token.Chain;
        document.getElementById('token2Group').textContent = token.Group;
    } else {
        document.getElementById('token2Symbol').textContent = 'None';
        document.getElementById('token2Chain').textContent = 'None';
        document.getElementById('token2Group').textContent = 'Guest';
    }
}

function lookupPair() {
    updateToken1Info();
    updateToken2Info();
    
    const group1 = document.getElementById('token1Group').textContent;
    const group2 = document.getElementById('token2Group').textContent;
    
    let pairType, multiplier, multiplierClass;
    
    if (group1 === 'Group1' && group2 === 'Group1') {
        pairType = 'Group1 <> Group1';
        multiplier = 'NO VOLUME';
        multiplierClass = 'no-volume';
    } else if (group1 === 'Guest' && group2 === 'Guest') {
        pairType = 'Guest <> Guest';
        multiplier = 'NO VOLUME';
        multiplierClass = 'no-volume';
    } else if ((group1 === 'Group1' && group2 === 'Group2') || (group1 === 'Group2' && group2 === 'Group1')) {
        pairType = 'Group1 <> Group2';
        multiplier = '0.25×';
        multiplierClass = 'low-volume';
    } else if (group1 === 'Group2' && group2 === 'Group2') {
        pairType = 'Group2 <> Group2';
        multiplier = '0.25×';
        multiplierClass = 'low-volume';
    } else if ((group1 === 'Group1' && group2 === 'Guest') || (group1 === 'Guest' && group2 === 'Group1')) {
        pairType = 'Group1 <> Guest';
        multiplier = '1×';
        multiplierClass = 'full-volume';
    } else if ((group1 === 'Group2' && group2 === 'Guest') || (group1 === 'Guest' && group2 === 'Group2')) {
        pairType = 'Group2 <> Guest';
        multiplier = '1×';
        multiplierClass = 'full-volume';
    } else {
        pairType = 'Unknown';
        multiplier = 'Unknown';
        multiplierClass = '';
    }
    
    document.getElementById('pairType').textContent = pairType;
    const multiplierElem = document.getElementById('multiplier');
    multiplierElem.textContent = multiplier;
    
    multiplierElem.className = '';
    if (multiplierClass) {
        multiplierElem.classList.add(multiplierClass);
    }
}

function showLoading(show) {
    const loading = document.querySelector('.loading');
    if (show) {
        loading.style.display = 'block';
    } else {
        loading.style.display = 'none';
    }
}
