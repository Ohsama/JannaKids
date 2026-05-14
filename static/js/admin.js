let currentOrdersData = [];
let sortKey = 'created_at';
let sortDesc = true;

document.addEventListener('DOMContentLoaded', () => {
    loadStats();
    loadOrders();
    setupSorting();
    
    // Delivery settings setup
    if(typeof ALGERIA_DATA !== 'undefined') {
        setupShippingAdminUI();
        loadCurrentShippingRates();
    }
    
    // Refresh every 30 seconds
    setInterval(() => {
        loadStats();
        loadOrders();
    }, 30000);
});

function loadStats() {
    fetch('/api/admin/stats')
        .then(res => res.json())
        .then(data => {
            if(data.error) return;
            document.getElementById('totalOrders').textContent = data.total_orders;
            document.getElementById('pendingOrders').textContent = data.pending_confirmations;
            document.getElementById('totalRevenue').textContent = data.total_revenue + ' DA';
        })
        .catch(err => console.error("Stats Error:", err));
}

function loadOrders() {
    fetch('/api/admin/orders')
        .then(res => res.json())
        .then(data => {
            if(data.error) return; // likely auth error
            currentOrdersData = data;
            sortAndRender();
        })
        .catch(err => console.error("Orders Error:", err));
}

function setupSorting() {
    document.querySelectorAll('.sortable').forEach(th => {
        th.style.cursor = 'pointer';
        th.addEventListener('click', () => {
            const key = th.getAttribute('data-sort');
            if(sortKey === key) {
                sortDesc = !sortDesc;
            } else {
                sortKey = key;
                sortDesc = true; // default descending for new sort
            }
            sortAndRender();
        });
    });
}

function sortAndRender() {
    let sortedData = [...currentOrdersData];
    sortedData.sort((a, b) => {
        let valA = a[sortKey];
        let valB = b[sortKey];
        
        if(typeof valA === 'string') valA = valA.toLowerCase();
        if(typeof valB === 'string') valB = valB.toLowerCase();
        
        if (valA < valB) return sortDesc ? 1 : -1;
        if (valA > valB) return sortDesc ? -1 : 1;
        return 0;
    });
    renderOrdersTable(sortedData);
}

function renderOrdersTable(orders) {
    const tbody = document.getElementById('ordersTableBody');
    tbody.innerHTML = '';

    if (orders.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 20px;">Pas de commandes pour le moment.</td></tr>';
        return;
    }

    orders.forEach(order => {
        const tr = document.createElement('tr');
        
        let waPhone = order.phone;
        if(waPhone.startsWith('0')) {
            waPhone = '213' + waPhone.substring(1);
        }
        const msg = encodeURIComponent(`Bonjour ${order.full_name}, nous vous contactons pour confirmer votre commande chez JamaaStore pour le Polo Enfant.`);
        const waLink = `https://wa.me/${waPhone}?text=${msg}`;
        const phLink = `tel:${order.phone}`;

        // SVG Icons
        const waSvg = `<svg viewBox="0 0 24 24"><path d="M12.031 0C5.383 0 0 5.378 0 12.025c0 2.148.563 4.246 1.632 6.102L.055 24l5.986-1.564c1.782.969 3.791 1.48 5.86 1.48h.005c6.645 0 12.028-5.385 12.028-12.034C23.935 5.386 18.574 0 12.031 0zm0 21.92h-.004c-1.802 0-3.568-.484-5.112-1.402l-.367-.216-3.805.996 1.016-3.707-.238-.378C2.551 15.655 2.03 13.882 2.03 12.025 2.03 6.545 6.49 2.085 11.973 2.085c5.485 0 9.944 4.462 9.944 9.942 0 5.48-4.46 9.893-9.886 9.893z"/></svg>`;
        const phSvg = `<svg viewBox="0 0 24 24"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>`;

        let bundleHtml = order.bundle_requested ? `<div class="bundle-badge">2 Ensembles (4200 DA)</div><br>` : ``;

        // Status options
        const statuses = [
            'Nouvelle Commande', 
            "Confirmé (En attente d'expédition)", 
            'Expédié', 
            'Livré/Encaissé', 
            'Retour'
        ];
        
        let selectHtml = `<select class="status-select" onchange="updateStatus(${order.id}, this.value)">`;
        statuses.forEach(s => {
            let selected = s === order.status ? 'selected' : '';
            selectHtml += `<option value="${s}" ${selected}>${s}</option>`;
        });
        selectHtml += `</select>`;

        tr.innerHTML = `
            <td>#${order.id}</td>
            <td>${order.created_at}</td>
            <td>
                <strong>${order.full_name}</strong><br>
                ${order.phone}<br>
                <div class="action-icons">
                    <a href="${waLink}" target="_blank" class="icon-btn wa" title="Message WhatsApp">${waSvg}</a>
                    <a href="${phLink}" class="icon-btn ph" title="Appeler le client">${phSvg}</a>
                </div>
            </td>
            <td>
                ${order.wilaya}<br>
                ${order.commune}
            </td>
            <td>
                ${bundleHtml}
                Couleur: ${order.color}<br>
                Taille: ${order.size}
            </td>
            <td>
                <strong>${order.delivery_type || 'Non spécifié'}</strong><br>
                ${order.delivery_cost ? `+${order.delivery_cost} DA` : ''}
            </td>
            <td>${selectHtml}</td>
        `;
        
        tbody.appendChild(tr);
    });
}

window.updateStatus = function(orderId, newStatus) {
    fetch(`/api/admin/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
    })
    .then(res => res.json())
    .then(data => {
        if(data.success) {
            // Reload stats specifically in case a status change affected revenue
            loadStats();
        } else {
            alert('Failed to update status');
            loadOrders(); // reload to reset UI
        }
    })
    .catch(err => {
        alert("Error updating status");
        console.error(err);
    });
};

function setupShippingAdminUI() {
    const container = document.getElementById('adminWilayasContainer');
    const wilayas = Object.keys(ALGERIA_DATA).sort();
    
    wilayas.forEach(w => {
        container.innerHTML += `
            <label style="display: flex; gap: 10px;">
                <input type="checkbox" class="wilaya-check" value="${w}">
                ${w}
            </label>
        `;
    });

    document.getElementById('selectAllW').addEventListener('change', (e) => {
        document.querySelectorAll('.wilaya-check').forEach(cb => {
            cb.checked = e.target.checked;
        });
    });

    document.getElementById('saveShippingBtn').addEventListener('click', () => {
        const selected = Array.from(document.querySelectorAll('.wilaya-check:checked')).map(cb => cb.value);
        if(selected.length === 0) {
            alert('Veuillez sélectionner au moins une wilaya.');
            return;
        }
        
        const desk = document.getElementById('priceDesk').value;
        const domi = document.getElementById('priceDomicile').value;
        const btn = document.getElementById('saveShippingBtn');
        btn.textContent = "Sauvegarde...";
        
        fetch('/api/shipping/bulk', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
                wilayas: selected,
                desk_price: desk,
                domicile_price: domi
            })
        })
        .then(res => res.json())
        .then(data => {
            btn.textContent = "Appliquer aux Wilayas sélectionnées";
            if(data.success) {
                alert('Tarifs mis à jour avec succès!');
                loadCurrentShippingRates();
            } else {
                alert('Erreur lors de la sauvegarde: ' + data.error);
            }
        })
        .catch(err => {
            btn.textContent = "Appliquer aux Wilayas sélectionnées";
            console.error(err);
        });
    });
}

function loadCurrentShippingRates() {
    fetch('/api/shipping')
        .then(res => res.json())
        .then(data => {
            const tbody = document.getElementById('currentShippingTable');
            tbody.innerHTML = '';
            const keys = Object.keys(data).sort();
            if(keys.length === 0) {
                tbody.innerHTML = '<tr><td colspan="3">Aucun tarif configuré (Défaut: 0 DA)</td></tr>';
                return;
            }
            keys.forEach(k => {
                let r = data[k];
                tbody.innerHTML += `
                    <tr>
                        <td style="font-weight: 500;">${k}</td>
                        <td>${r.desk} DA</td>
                        <td>${r.domicile} DA</td>
                    </tr>
                `;
            });
        })
        .catch(err => console.error(err));
}
