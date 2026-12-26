(function (window) {
  "use strict";

  var LS = {
    companies: "zenticCrmCompanies",
    leads: "zenticCrmLeads",
    deals: "zenticCrmDeals",
    seeded: "zenticCrmSeeded"
  };

  function uid(prefix) {
    return prefix + "-" + Date.now().toString(36).slice(-5) + Math.floor(Math.random() * 900 + 100);
  }

  function esc(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function fmtCurrency(n) {
    n = Number(n) || 0;
    return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  }

  function fmtDate(d) {
    var date = (d instanceof Date) ? d : new Date(d);
    if (isNaN(date.getTime())) return d;
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  function read(key) {
    try {
      var raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function write(key, value) {
    window.localStorage.setItem(key, JSON.stringify(value));
  }

  var STAGE_PROBABILITY = { "New": 10, "Qualified": 30, "Proposal": 50, "Negotiation": 70, "Won": 100, "Lost": 0 };
  var STAGE_ORDER = ["New", "Qualified", "Proposal", "Negotiation", "Won"];

  /* ---------- Seed data ---------- */

  function seedCompanies() {
    return [
      { id: "co-1001", name: "Nova Cloud Systems", industry: "Technology", website: "novacloud.io", phone: "+1 (415) 555-0201", email: "hello@novacloud.io", city: "San Francisco", country: "United States", size: "201-500", status: "Active", avatarImg: "assets/img/avatar/avatar-1.png", createdAt: "2025-08-12" },
      { id: "co-1002", name: "BrightPath Logistics", industry: "Logistics", website: "brightpathlog.com", phone: "+1 (312) 555-0233", email: "contact@brightpathlog.com", city: "Chicago", country: "United States", size: "501-1000", status: "Active", avatarImg: "assets/img/avatar/avatar-2.png", createdAt: "2025-07-03" },
      { id: "co-1003", name: "Meridian Health Group", industry: "Healthcare", website: "meridianhealth.org", phone: "+1 (206) 555-0177", email: "info@meridianhealth.org", city: "Seattle", country: "United States", size: "1000+", status: "Active", avatarImg: "assets/img/avatar/avatar-5.png", createdAt: "2025-09-20" },
      { id: "co-1004", name: "Golden Gate Realty", industry: "Real Estate", website: "goldengaterealty.com", phone: "+1 (415) 555-0299", email: "sales@goldengaterealty.com", city: "San Francisco", country: "United States", size: "51-200", status: "Active", avatarImg: "assets/img/avatar/avatar-6.png", createdAt: "2025-10-08" },
      { id: "co-1005", name: "Pinnacle Manufacturing Co.", industry: "Manufacturing", website: "pinnaclemfg.com", phone: "+1 (313) 555-0144", email: "procurement@pinnaclemfg.com", city: "Detroit", country: "United States", size: "501-1000", status: "Active", avatarImg: "assets/img/avatar/avatar-3.png", createdAt: "2025-06-15" },
      { id: "co-1006", name: "Bluewave Media", industry: "Media & Advertising", website: "bluewavemedia.com", phone: "+1 (310) 555-0188", email: "team@bluewavemedia.com", city: "Los Angeles", country: "United States", size: "51-200", status: "Active", avatarImg: "assets/img/avatar/avatar-4.png", createdAt: "2025-11-01" },
      { id: "co-1007", name: "Summit Financial Partners", industry: "Finance", website: "summitfp.com", phone: "+1 (212) 555-0166", email: "contact@summitfp.com", city: "New York", country: "United States", size: "201-500", status: "Active", avatarImg: "assets/img/avatar/avatar-7.png", createdAt: "2025-05-22" },
      { id: "co-1008", name: "Evergreen Retail Group", industry: "Retail", website: "evergreenretail.com", phone: "+1 (480) 555-0122", email: "it@evergreenretail.com", city: "Phoenix", country: "United States", size: "1000+", status: "Inactive", avatarImg: "assets/img/avatar/avatar-8.png", createdAt: "2025-04-11" }
    ];
  }

  function seedLeads() {
    return [
      { id: "lead-2001", name: "Michael Chen", email: "michael.chen@novacloud.io", phone: "+1 (415) 555-0301", companyId: "co-1001", jobTitle: "CTO", source: "Website", status: "Qualified", temperature: "Hot", owner: "Priya Shah", value: 45000, avatarImg: "assets/img/avatar/avatar-1.png", createdAt: "2026-06-01", notes: [
        { id: "note-1", text: "Initial discovery call completed. Interested in enterprise tier.", date: "2026-06-02", author: "Priya Shah" },
        { id: "note-2", text: "Sent proposal deck, awaiting technical review from their team.", date: "2026-06-10", author: "Priya Shah" }
      ] },
      { id: "lead-2002", name: "Jessica Alvarez", email: "jessica.alvarez@brightpathlog.com", phone: "+1 (312) 555-0322", companyId: "co-1002", jobTitle: "Operations Director", source: "Referral", status: "Contacted", temperature: "Warm", owner: "Daniel Cho", value: 22000, avatarImg: "assets/img/avatar/avatar-2.png", createdAt: "2026-06-05", notes: [
        { id: "note-1", text: "Referred by existing client. Follow-up call scheduled.", date: "2026-06-06", author: "Daniel Cho" }
      ] },
      { id: "lead-2003", name: "Robert Kim", email: "robert.kim@meridianhealth.org", phone: "+1 (206) 555-0355", companyId: "co-1003", jobTitle: "IT Manager", source: "Trade Show", status: "New", temperature: "Cold", owner: "Maria Gomez", value: 18000, avatarImg: "assets/img/avatar/avatar-5.png", createdAt: "2026-06-20", notes: [] },
      { id: "lead-2004", name: "Laura Bennett", email: "laura.bennett@goldengaterealty.com", phone: "+1 (415) 555-0366", companyId: "co-1004", jobTitle: "VP Sales", source: "Social Media", status: "Qualified", temperature: "Hot", owner: "Tom Becker", value: 60000, avatarImg: "assets/img/avatar/avatar-6.png", createdAt: "2026-05-28", notes: [
        { id: "note-1", text: "Very engaged, wants a live demo next week.", date: "2026-05-30", author: "Tom Becker" }
      ] },
      { id: "lead-2005", name: "David Osei", email: "david.osei@pinnaclemfg.com", phone: "+1 (313) 555-0311", companyId: "co-1005", jobTitle: "Procurement Lead", source: "Cold Call", status: "Contacted", temperature: "Warm", owner: "Priya Shah", value: 32000, avatarImg: "assets/img/avatar/avatar-3.png", createdAt: "2026-06-12", notes: [] },
      { id: "lead-2006", name: "Nina Petrova", email: "nina.petrova@bluewavemedia.com", phone: "+1 (310) 555-0344", companyId: "co-1006", jobTitle: "Marketing Director", source: "Website", status: "Converted", temperature: "Hot", owner: "Daniel Cho", value: 27500, avatarImg: "assets/img/avatar/avatar-4.png", createdAt: "2026-04-18", notes: [
        { id: "note-1", text: "Signed contract for the Marketing Automation Suite.", date: "2026-05-02", author: "Daniel Cho" }
      ] },
      { id: "lead-2007", name: "Carlos Mendes", email: "carlos.mendes@summitfp.com", phone: "+1 (212) 555-0388", companyId: "co-1007", jobTitle: "CFO", source: "Referral", status: "New", temperature: "Cold", owner: "Maria Gomez", value: 85000, avatarImg: "assets/img/avatar/avatar-7.png", createdAt: "2026-06-25", notes: [] },
      { id: "lead-2008", name: "Amanda Foster", email: "amanda.foster@evergreenretail.com", phone: "+1 (480) 555-0399", companyId: "co-1008", jobTitle: "Head of IT", source: "Advertisement", status: "Unqualified", temperature: "Cold", owner: "Tom Becker", value: 12000, avatarImg: "assets/img/avatar/avatar-8.png", createdAt: "2026-03-14", notes: [
        { id: "note-1", text: "Budget frozen for this fiscal year, revisit in Q1.", date: "2026-03-20", author: "Tom Becker" }
      ] },
      { id: "lead-2009", name: "Tariq Hassan", email: "tariq.hassan@novacloud.io", phone: "+1 (415) 555-0312", companyId: "co-1001", jobTitle: "VP Engineering", source: "Website", status: "Qualified", temperature: "Warm", owner: "Priya Shah", value: 40000, avatarImg: "assets/img/avatar/avatar-1.png", createdAt: "2026-06-08", notes: [] },
      { id: "lead-2010", name: "Sophie Laurent", email: "sophie.laurent@brightpathlog.com", phone: "+1 (312) 555-0300", companyId: "co-1002", jobTitle: "CEO", source: "Referral", status: "Contacted", temperature: "Hot", owner: "Daniel Cho", value: 95000, avatarImg: "assets/img/avatar/avatar-2.png", createdAt: "2026-06-18", notes: [
        { id: "note-1", text: "Wants an executive briefing with our leadership team.", date: "2026-06-19", author: "Daniel Cho" }
      ] },
      { id: "lead-2011", name: "Grace Okafor", email: "grace.okafor@indie-consult.com", phone: "+1 (646) 555-0177", companyId: null, jobTitle: "Independent Consultant", source: "Social Media", status: "New", temperature: "Warm", owner: "Maria Gomez", value: 8000, avatarImg: "assets/img/avatar/avatar-9.png", createdAt: "2026-06-27", notes: [] },
      { id: "lead-2012", name: "Kevin Walsh", email: "kevin.walsh@summitfp.com", phone: "+1 (212) 555-0355", companyId: "co-1007", jobTitle: "Director of Operations", source: "Trade Show", status: "Converted", temperature: "Hot", owner: "Daniel Cho", value: 51000, avatarImg: "assets/img/avatar/avatar-7.png", createdAt: "2026-05-05", notes: [
        { id: "note-1", text: "Signed off on Payroll Automation deal.", date: "2026-05-20", author: "Daniel Cho" }
      ] }
    ];
  }

  function buildTimeline(stage, dateStr) {
    var base = new Date(dateStr);
    var steps = [
      { stage: "New", note: "Deal created", offset: 0 },
      { stage: "Qualified", note: "Budget and authority confirmed", offset: 3 },
      { stage: "Proposal", note: "Proposal sent to decision maker", offset: 8 },
      { stage: "Negotiation", note: "Terms under negotiation", offset: 14 },
      { stage: "Won", note: "Contract signed", offset: 20 }
    ];
    if (stage === "Lost") {
      return [
        { stage: "New", note: "Deal created", date: fmtOffset(base, 0) },
        { stage: "Lost", note: "Prospect chose a competitor", date: fmtOffset(base, 10) }
      ];
    }
    var idx = STAGE_ORDER.indexOf(stage);
    return steps.slice(0, Math.max(1, idx + 1)).map(function (s) {
      return { stage: s.stage, note: s.note, date: fmtOffset(base, s.offset) };
    });
  }

  function fmtOffset(base, days) {
    var d = new Date(base);
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  }

  function seedDeals() {
    var raw = [
      { id: "deal-3001", title: "Enterprise Platform License", companyId: "co-1001", leadId: "lead-2001", value: 45000, stage: "Proposal", owner: "Priya Shah", expectedCloseDate: "2026-07-15", createdAt: "2026-06-02" },
      { id: "deal-3002", title: "Fleet Tracking Rollout", companyId: "co-1002", leadId: "lead-2010", value: 95000, stage: "Negotiation", owner: "Daniel Cho", expectedCloseDate: "2026-07-20", createdAt: "2026-06-19" },
      { id: "deal-3003", title: "EHR Integration", companyId: "co-1003", leadId: "lead-2003", value: 18000, stage: "New", owner: "Maria Gomez", expectedCloseDate: "2026-08-05", createdAt: "2026-06-20" },
      { id: "deal-3004", title: "CRM Migration", companyId: "co-1004", leadId: "lead-2004", value: 60000, stage: "Qualified", owner: "Tom Becker", expectedCloseDate: "2026-07-25", createdAt: "2026-05-30" },
      { id: "deal-3005", title: "Supply Chain Software", companyId: "co-1005", leadId: "lead-2005", value: 32000, stage: "Proposal", owner: "Priya Shah", expectedCloseDate: "2026-07-30", createdAt: "2026-06-12" },
      { id: "deal-3006", title: "Marketing Automation Suite", companyId: "co-1006", leadId: "lead-2006", value: 27500, stage: "Won", owner: "Daniel Cho", expectedCloseDate: "2026-05-02", createdAt: "2026-04-18" },
      { id: "deal-3007", title: "Compliance Reporting Tool", companyId: "co-1007", leadId: "lead-2007", value: 85000, stage: "Negotiation", owner: "Maria Gomez", expectedCloseDate: "2026-08-10", createdAt: "2026-06-25" },
      { id: "deal-3008", title: "POS Upgrade", companyId: "co-1008", leadId: "lead-2008", value: 12000, stage: "Lost", owner: "Tom Becker", expectedCloseDate: "2026-04-01", createdAt: "2026-03-14" },
      { id: "deal-3009", title: "API Gateway Add-on", companyId: "co-1001", leadId: "lead-2009", value: 40000, stage: "Qualified", owner: "Priya Shah", expectedCloseDate: "2026-08-01", createdAt: "2026-06-08" },
      { id: "deal-3010", title: "Payroll Automation", companyId: "co-1007", leadId: "lead-2012", value: 51000, stage: "Won", owner: "Daniel Cho", expectedCloseDate: "2026-05-20", createdAt: "2026-05-05" }
    ];
    return raw.map(function (d) {
      return Object.assign({}, d, {
        probability: STAGE_PROBABILITY[d.stage],
        timeline: buildTimeline(d.stage, d.createdAt)
      });
    });
  }

  /* ---------- Init / seeding ---------- */

  function init() {
    if (read(LS.seeded)) return;
    write(LS.companies, seedCompanies());
    write(LS.leads, seedLeads());
    write(LS.deals, seedDeals());
    write(LS.seeded, true);
  }

  /* ---------- Public CRUD API ---------- */

  var CrmStore = {
    uid: uid,
    escapeHtml: esc,
    formatCurrency: fmtCurrency,
    formatDate: fmtDate,
    stageOrder: STAGE_ORDER,
    stageProbability: STAGE_PROBABILITY,
    owners: ["Priya Shah", "Daniel Cho", "Maria Gomez", "Tom Becker"],

    resetDemoData: function () {
      window.localStorage.removeItem(LS.seeded);
      init();
    },

    getCompanies: function () { return read(LS.companies) || []; },
    getCompany: function (id) { return this.getCompanies().filter(function (c) { return c.id === id; })[0] || null; },
    saveCompany: function (company) {
      var list = this.getCompanies();
      if (!company.id) {
        company.id = uid("co");
        company.createdAt = new Date().toISOString().slice(0, 10);
        list.push(company);
      } else {
        list = list.map(function (c) { return c.id === company.id ? Object.assign({}, c, company) : c; });
      }
      write(LS.companies, list);
      return company;
    },
    deleteCompany: function (id) {
      write(LS.companies, this.getCompanies().filter(function (c) { return c.id !== id; }));
    },
    companyLeadCount: function (companyId) {
      return this.getLeads().filter(function (l) { return l.companyId === companyId; }).length;
    },
    companyDealsValue: function (companyId) {
      return this.getDeals().filter(function (d) { return d.companyId === companyId && d.stage !== "Lost"; })
        .reduce(function (sum, d) { return sum + d.value; }, 0);
    },

    getLeads: function () { return read(LS.leads) || []; },
    getLead: function (id) { return this.getLeads().filter(function (l) { return l.id === id; })[0] || null; },
    saveLead: function (lead) {
      var list = this.getLeads();
      if (!lead.id) {
        lead.id = uid("lead");
        lead.createdAt = new Date().toISOString().slice(0, 10);
        lead.notes = lead.notes || [];
        list.push(lead);
      } else {
        list = list.map(function (l) { return l.id === lead.id ? Object.assign({}, l, lead) : l; });
      }
      write(LS.leads, list);
      return lead;
    },
    deleteLead: function (id) {
      write(LS.leads, this.getLeads().filter(function (l) { return l.id !== id; }));
    },
    addLeadNote: function (leadId, text, author) {
      var list = this.getLeads().map(function (l) {
        if (l.id !== leadId) return l;
        var notes = (l.notes || []).concat([{ id: uid("note"), text: text, date: new Date().toISOString().slice(0, 10), author: author || "Admin User" }]);
        return Object.assign({}, l, { notes: notes });
      });
      write(LS.leads, list);
    },
    convertLeadToDeal: function (leadId) {
      var lead = this.getLead(leadId);
      if (!lead) return null;
      var deal = {
        id: uid("deal"),
        title: lead.name + " - New Opportunity",
        companyId: lead.companyId,
        leadId: lead.id,
        value: lead.value || 0,
        stage: "New",
        owner: lead.owner,
        expectedCloseDate: fmtOffset(new Date(), 30),
        createdAt: new Date().toISOString().slice(0, 10),
        probability: STAGE_PROBABILITY.New
      };
      deal.timeline = buildTimeline("New", deal.createdAt);
      var deals = this.getDeals();
      deals.push(deal);
      write(LS.deals, deals);
      this.saveLead({ id: lead.id, status: "Converted" });
      return deal;
    },

    getDeals: function () { return read(LS.deals) || []; },
    getDeal: function (id) { return this.getDeals().filter(function (d) { return d.id === id; })[0] || null; },
    saveDeal: function (deal) {
      var list = this.getDeals();
      if (!deal.id) {
        deal.id = uid("deal");
        deal.createdAt = new Date().toISOString().slice(0, 10);
        deal.probability = STAGE_PROBABILITY[deal.stage] || 10;
        deal.timeline = buildTimeline(deal.stage, deal.createdAt);
        list.push(deal);
      } else {
        list = list.map(function (d) { return d.id === deal.id ? Object.assign({}, d, deal) : d; });
      }
      write(LS.deals, list);
      return deal;
    },
    deleteDeal: function (id) {
      write(LS.deals, this.getDeals().filter(function (d) { return d.id !== id; }));
    },
    updateDealStage: function (id, stage) {
      var list = this.getDeals().map(function (d) {
        if (d.id !== id) return d;
        var updated = Object.assign({}, d, { stage: stage, probability: STAGE_PROBABILITY[stage] });
        updated.timeline = updated.timeline.concat([{ stage: stage, note: "Stage updated by admin", date: new Date().toISOString().slice(0, 10) }]);
        return updated;
      });
      write(LS.deals, list);
    }
  };

  init();
  window.CrmStore = CrmStore;

})(window);
