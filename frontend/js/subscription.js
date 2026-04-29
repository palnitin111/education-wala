// =====================================================
//  subscription.js — Fetch & render plans from API
// =====================================================

document.addEventListener('DOMContentLoaded', async () => {
  const grid = document.getElementById('plansGrid');
  const billingBtn   = document.getElementById('billingToggle');
  const monthlyLabel = document.getElementById('monthlyLabel');
  const yearlyLabel  = document.getElementById('yearlyLabel');
  let isYearly = false;
  let plans = [];

  const iconMap = { Basic: 'school', Pro: 'local_fire_department', Elite: 'workspace_premium' };
  const iconClass = { Basic: '', Pro: 'pro-icon', Elite: 'elite-icon' };

  const renderPlans = (data, yearly) => {
    if (!grid) return;
    grid.innerHTML = data.map((plan, i) => `
      <div class="plan-card ${plan.isPopular ? 'plan-featured' : ''}">
        ${plan.isPopular ? `<div class="plan-popular-label">${plan.badge || 'MOST POPULAR'}</div>` : ''}
        <div class="plan-header">
          <div class="plan-icon ${iconClass[plan.name] || ''}">
            <span class="material-icons">${iconMap[plan.name] || 'school'}</span>
          </div>
          <h3>${plan.name.toUpperCase()}</h3>
          <p>${plan.description}</p>
        </div>
        <div class="plan-price">
          <span class="price-amount" data-monthly="${plan.monthlyPrice}" data-yearly="${plan.yearlyPrice}">
            ₹${(yearly ? plan.yearlyPrice : plan.monthlyPrice).toLocaleString('en-IN')}
          </span>
          <span class="price-period">${yearly ? '/year' : '/month'}</span>
        </div>
        <button class="btn-${plan.isPopular ? 'primary' : 'outline'} plan-btn ${plan.name === 'Elite' ? 'elite-btn' : ''}"
          onclick="handleSubscribe('${plan.slug}')">
          Get ${plan.name}
        </button>
        <div class="plan-features">
          ${plan.features.map(f => `
            <div class="feature-${f.included ? 'yes' : 'no'}">
              <span class="material-icons">${f.included ? 'check_circle' : 'cancel'}</span>
              ${f.text}
            </div>
          `).join('')}
        </div>
      </div>
    `).join('');
  };

  // Billing toggle
  if (billingBtn) {
    billingBtn.addEventListener('click', () => {
      isYearly = !isYearly;
      billingBtn.classList.toggle('on', isYearly);
      if (monthlyLabel) monthlyLabel.classList.toggle('active', !isYearly);
      if (yearlyLabel)  yearlyLabel.classList.toggle('active',  isYearly);
      renderPlans(plans, isYearly);
    });
  }

  // Subscribe handler
  window.handleSubscribe = async (slug) => {
    if (!window.authUtils?.isLoggedIn()) {
      window.location.href = 'login.html';
      return;
    }
    try {
      const res = await window.api.subscriptionAPI.buy({ planSlug: slug, billingCycle: isYearly ? 'yearly' : 'monthly' });
      if (window.showToast) showToast(`Subscribed to ${res.data.plan}! 🎉`, 'success');
    } catch {}
  };

  // Load plans
  if (grid) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:48px;color:#999;"><span class="material-icons" style="font-size:40px;display:block;margin-bottom:8px;">sync</span>Loading plans...</div>`;
    try {
      const res = await window.api.subscriptionAPI.getPlans();
      plans = res.data;
      renderPlans(plans, isYearly);
    } catch {
      grid.innerHTML = `<p style="color:#999;padding:24px;">Failed to load plans.</p>`;
    }
  }
});
