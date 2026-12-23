/* ==========================================================================
   Investors Page — Navigation + Light/Dark Header Sync + 8-Tab Data Hub
   All documents sourced from https://www.tossthe.co.in/company/investor/
   ========================================================================== */

const TABS = [
  {
    id: "annual-report",
    label: "Annual Report",
    items: [
      { title: "Annual Report 2025-26", date: "Aug 14, 2026", url: "https://www.tossthe.co.in/wp-content/themes/ttc-theme/assets/investor/TTC%20Annual%20Report%202025-26.pdf", action: "PDF" },
      { title: "Annual Report 2024-25", date: "Feb 26, 2026", url: "https://www.tossthe.co.in/wp-content/themes/ttc-theme/assets/investor/TTC%20Annual%20Report%202025.pdf", action: "PDF" },
    ],
  },
  {
    id: "general-meetings",
    label: "General Meetings",
    groups: [
      {
        heading: "Sixth Annual General Meeting (2026)",
        items: [
          { title: "Summary of Proceedings at the AGM 2026", date: "2026", url: "https://www.tossthe.co.in/wp-content/themes/ttc-theme/assets/investor/General%20Meetings/Summary%20of%20Proceedings%20at%20the%20AGM%202026.pdf", action: "PDF" },
          { title: "Voting Results and Scrutinizer Report", date: "2026", url: "https://www.tossthe.co.in/wp-content/themes/ttc-theme/assets/investor/General%20Meetings/Voting%20Results%20and%20Scrutinizer%20Report%202026.pdf", action: "PDF" },
          { title: "Transcript of the AGM", date: "2026", url: "https://www.tossthe.co.in/wp-content/themes/ttc-theme/assets/investor/General%20Meetings/AGM%20Transcript%202026.pdf", action: "PDF" },
          { title: "Chairman's Speech", date: "2026", url: "https://www.tossthe.co.in/wp-content/themes/ttc-theme/assets/investor/General%20Meetings/Chairman%20Speech%202026.pdf", action: "PDF" },
          { title: "Recording of the AGM", date: "2026", url: "https://youtu.be/5yX3H0Ff2bg", action: "Watch" },
        ],
      },
      {
        heading: "Fifth Annual General Meeting (2025)",
        items: [
          { title: "Summary of Proceedings at the AGM", date: "2025", url: "https://www.tossthe.co.in/wp-content/themes/ttc-theme/assets/investor/General%20Meetings/Summary%20of%20Proceedings%20at%20the%20AGM.pdf", action: "PDF" },
          { title: "Chairman's Speech", date: "2025", url: "https://www.tossthe.co.in/wp-content/themes/ttc-theme/assets/investor/General%20Meetings/Chairman's%20Speech.pdf", action: "PDF" },
          { title: "Recording of the AGM", date: "2025", url: "https://youtu.be/J_iNG37DrjA", action: "Watch" },
          { title: "Voting Results and Scrutinizer Report", date: "2025", url: "https://www.tossthe.co.in/wp-content/themes/ttc-theme/assets/investor/General%20Meetings/CoveringLetter.pdf", action: "PDF" },
          { title: "Transcript of the AGM", date: "2025", url: "https://www.tossthe.co.in/wp-content/themes/ttc-theme/assets/investor/General%20Meetings/AGM%20Transcript.pdf", action: "PDF" },
        ],
      },
    ],
  },
  {
    id: "bse-announcements",
    label: "BSE Announcement",
    searchable: true,
    items: [
      { title: "Announcement under Regulation 30 (LODR)-Change in Directorate", date: "12 Dec 2026", url: "https://www.bseindia.com/xml-data/corpfiling/AttachLive/78b58d4a-95d9-443e-940d-205052796848.pdf" },
      { title: "Announcement under Regulation 30 (LODR)-Resignation of Director", date: "12 Dec 2026", url: "https://www.bseindia.com/xml-data/corpfiling/AttachLive/00f52163-3de1-413a-87b5-49f189a3f5d0.pdf" },
      { title: "Board Meeting Outcome for Outcome Of Board Meeting Held On Saturday, 12Th December, 2026", date: "12 Dec 2026", url: "https://www.bseindia.com/xml-data/corpfiling/AttachLive/f1ef33f0-00dc-42d7-9944-51ea68aa0f08.pdf" },
      { title: "Statement Of Deviation Or Variation In Utilization Of Funds Raised Through Initial Public Offer (IPO) Under Regulation 32 Of SEBI (LODR) Regulation, 2015 For The Half Year Ended 30Th September 2026", date: "10 Nov 2026", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/aaaf8744-3f71-472d-89af-308971e9911e.pdf" },
      { title: "Unaudited Financial Results For The Half Year Ended 30Th September 2026", date: "10 Nov 2026", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/93237b20-cb2b-4953-93a1-aba878fc04d8.pdf" },
      { title: "Board Meeting Outcome for Outcome Of Board Meeting Dated 10Th November, 2026", date: "10 Nov 2026", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/d0010130-8713-4961-9e6e-d7450f536691.pdf" },
      { title: "Board Meeting Intimation for Considering And Approving The Unaudited Financial Results Along With The Limited Review Report Of The Auditor's Thereon For The Half Year Ended 30Th September 2026", date: "3 Nov 2026", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/5d38d382-e5bb-48fa-a188-5f7480bf8be2.pdf" },
      { title: "Compliances-Certificate under Reg. 74 (5) of SEBI (DP) Regulations, 2018", date: "14 Oct 2026", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/c4dfc905-26fb-46c1-899b-91b5376a2f4f.pdf" },
      { title: "Closure of Trading Window", date: "28 Sep 2026", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/e8230928-7d3a-4d39-ab4a-8af361a2c08a.pdf" },
      { title: "Shareholder Meeting / Postal Ballot-Scrutinizer's Report", date: "12 Sep 2026", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/0cfa2671-3989-4cbe-aebd-4bdf8d4e4d17.pdf" },
      { title: "Shareholder Meeting / Postal Ballot-Outcome of AGM", date: "11 Sep 2026", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/b6d00518-e2cd-44b5-b2a1-a921f4595985.pdf" },
      { title: "Announcement under Regulation 30 (LODR)-Newspaper Publication", date: "15 Aug 2026", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/ecdee7eb-9f86-4f10-8c78-d56cb527c384.pdf" },
      { title: "Letter To Members", date: "14 Aug 2026", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/fb39345b-65ac-4b2b-9513-9b1e57e39dc9.pdf" },
      { title: "Intimation Of Book Closure For The Sixth Annual General Meeting ('AGM')", date: "14 Aug 2026", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/93cf2e83-f9dd-4de1-a031-91b0989480c2.pdf" },
      { title: "Notice Convening The Sixth Annual General Meeting (AGM) For FY 2025-26", date: "14 Aug 2026", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/e5566d57-d58c-4932-945e-1f76ce2e7ace.pdf" },
      { title: "Reg. 34 (1) Annual Report.", date: "14 Aug 2026", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/817a016c-b8e5-449e-acde-89b962eccf59.pdf" },
      { title: "Compliances-Certificate under Reg. 74 (5) of SEBI (DP) Regulations, 2018", date: "14 Jul 2026", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/a0d024fc-6cb5-4504-8f2b-91a1b85d4cde.pdf" },
      { title: "Clarification On Price Movement", date: "15 Jun 2026", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/d6a1e535-6fab-4edb-a6ec-dbc80250a64e.pdf" },
      { title: "Clarification sought from Toss The Coin Ltd", date: "12 Jun 2026 · No attachment", url: "" },
      { title: "Statement Of Deviation Or Variation In Utilization Of Funds Raised Through Initial Public Offer (IPO) Under Regulation 32 Of SEBI (LODR) Regulation, 2015 For The Half Year Ended 31st March 2026", date: "29 May 2026", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/0d948663-f872-43ac-92ea-75cb34dac012.pdf" },
      { title: "Announcement Under Regulation 30 Of The SEBI (LODR) Regulations, 2015 For Appointment Of Internal Auditors And Secretarial Auditors", date: "29 May 2026", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/59158bfe-086b-40c0-89d8-166b3b61ccfb.pdf" },
      { title: "Audited Financial Results Of The Company For The Quarter And Year Ended As On 31st March 2026, Together With Report Of The Auditor's Thereon", date: "29 May 2026", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/7b6fc920-c3c5-46c6-bf44-8ed287550b87.pdf" },
      { title: "Board Meeting Outcome for Outcome Of Board Meeting Dated 29.05.2026 - Audited Financial Results Of The Company For The Quarter And Year Ended As On 31st March 2026, Together With Report Of The Auditor's Thereon", date: "29 May 2026", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/352fd387-9cf4-4f8d-8eb5-2d320b36320a.pdf" },
      { title: "Board Meeting Intimation for Considering And Approving The Audited Financial Results Along With The Auditors Report For The Half Year And Financial Year Ended 31st March 2026", date: "21 May 2026", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/8517a864-12f9-4db8-b941-74ad30310448.pdf" },
      { title: "Format of the Initial Disclosure to be made by an entity identified as a Large Corporate : Annexure A", date: "29 Apr 2026", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/ad6f2268-7561-4563-8423-78034fbfd390.pdf" },
      { title: "Compliances-Certificate under Reg. 74 (5) of SEBI (DP) Regulations, 2018 (Quarter Ended 31.03.2026)", date: "14 Apr 2026", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/5a514fd4-3a84-4b87-be6f-267ef8b0bb7f.pdf" },
      { title: "Board Meeting Outcome for Outcome Of Board Meeting Held On 9th March 2026", date: "09 Mar 2026", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/6fce3683-aac9-4e49-b9e9-4035b6214cef.pdf" },
      { title: "Board Meeting Intimation for Considering Declaration Of Interim Dividend (3rd For 2025-26)", date: "04 Mar 2026", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/e28d9b68-f3d9-4ab0-8872-8ec4c663ae70.pdf" },
      { title: "Announcement under Regulation 30 (LODR)-Award_of_Order_Receipt_of_Order (Statement of Work & Master CMO Retainer Service Agreement)", date: "03 Feb 2026", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/d10dbbbf-5b78-4309-9a85-68b2353b38ff.pdf" },
      { title: "Compliances-Certificate under Reg. 74 (5) of SEBI (DP) Regulations, 2018 (Quarter Ended 31.12.2025)", date: "16 Jan 2026", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/21b44d46-422b-4838-be0e-b510b65ff8da.pdf" },
      { title: "Disclosure Under Regulation 7(2) Of SEBI (Prohibition Of Insider Trading) Regulations, 2015", date: "12 Dec 2025", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/19a4d3be-2649-4c24-9365-640ff9faed10.pdf" },
      { title: "Announcement under Regulation 30 (LODR)-Earnings Call Transcript", date: "21 Nov 2025", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/716026ce-eb38-47cc-a2a9-17a303072c7f.pdf" },
      { title: "Announcement under Regulation 30 (LODR)-Analyst / Investor Meet - Outcome", date: "17 Nov 2025", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/536f3dc5-55dc-4cdf-bb5d-b48229dab90c.pdf" },
      { title: "Statement Of Deviation Or Variation In Utilization Of Funds Raised Through Initial Public Offer (IPO) By The Company, For The Half Year Ended 30th September 2025", date: "13 Nov 2025", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/ffa4c0ec-1046-4bbe-9454-e24363955f19.pdf" },
      { title: "Announcement under Regulation 30 (LODR)-Press Release / Media Release", date: "13 Nov 2025", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/f7914b1a-2650-4588-942f-f3a5795fe388.pdf" },
      { title: "Unaudited Financial Results For The Half Year Ended 30th September, 2025", date: "13 Nov 2025", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/662fec84-47dd-49ac-b8fe-00e7b4a5b4ef.pdf" },
      { title: "Board Meeting Outcome for Outcome Of The Board Meeting Held On 13th November, 2025", date: "13 Nov 2025", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/e57e6977-bf0a-43ed-8ccf-f7f618b9addb.pdf" },
      { title: "Announcement under Regulation 30 (LODR)-Analyst / Investor Meet - Intimation", date: "11 Nov 2025", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/2d76e2d6-1cfb-45f3-8a76-516673881c91.pdf" },
      { title: "Board Meeting Intimation for Considering And Approving The Unaudited Financial Results Along With The Limited Review Report Of The Auditor's Thereon For The Half Year Ended 30th September 2025", date: "05 Nov 2025", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/5133889a-9bdb-4f38-a9bf-cd447fa9ce83.pdf" },
      { title: "Announcement under Regulation 30 (LODR)-Award_of_Order_Receipt_of_Order (Master Retainer Service Agreement)", date: "15 Oct 2025", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/fbd932c6-e92a-48a4-b8c7-925fab9acdb6.pdf" },
      { title: "Compliances-Certificate under Reg. 74 (5) of SEBI (DP) Regulations, 2018 (Quarter Ended 30.09.2025)", date: "14 Oct 2025", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/d8f493c5-c957-42df-9f08-3b2d3212f07f.pdf" },
      { title: "Announcement under Regulation 30 (LODR)-Award_of_Order_Receipt_of_Order (Statement of Work & Master CMO Retainer Service Agreement)", date: "01 Oct 2025", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/c90606b2-3736-444f-9dfe-847f8898557a.pdf" },
      { title: "Closure of Trading Window", date: "29 Sep 2025", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/95c169b5-2d9e-4ea1-91e7-a0e7042a4281.pdf" },
      { title: "Shareholder Meeting / Postal Ballot-Scrutinizer's Report", date: "12 Sep 2025", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/e62ae8e2-e5ff-4da5-a888-b9ecbe90739f.pdf" },
      { title: "Shareholder Meeting / Postal Ballot-Outcome of AGM", date: "11 Sep 2025", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/b97564a3-88f2-4b5c-9365-cbe3cc090bff.pdf" },
      { title: "Announcement under Regulation 30 (LODR)-Award_of_Order_Receipt_of_Order (Master CMO and EBO Retainer Service Agreement)", date: "22 Aug 2025", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/860eac00-907e-4f0b-8f1e-8384aed01e9e.pdf" },
      { title: "Announcement under Regulation 30 (LODR)-Newspaper Publication", date: "17 Aug 2025", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/92ceb661-e1ee-4e12-8649-27322386ab6c.pdf" },
      { title: "Letters To Members", date: "16 Aug 2025", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/3766b687-1e45-4a5e-901c-e9eb7b7b2bff.pdf" },
      { title: "Intimation Of Book Closure For The Fifth Annual General Meeting ('AGM')", date: "16 Aug 2025", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/4ddf4873-1881-4516-8672-d7befe9ce6a3.pdf" },
      { title: "Notice Convening The Fifth Annual General Meeting ('AGM') For FY 2024-25", date: "16 Aug 2025", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/d2fdf716-8299-49ff-bc43-801daab512c0.pdf" },
      { title: "Reg. 34 (1) Annual Report", date: "16 Aug 2025", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/6e631cc9-1184-4eae-8f66-0c9b63bb2d51.pdf" },
      { title: "Compliances-Certificate under Reg. 74 (5) of SEBI (DP) Regulations, 2018 (Quarter Ended 30.06.2025)", date: "14 Jul 2025", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/48e5f2bf-a9ae-4917-aae7-6bd205c79635.pdf" },
      { title: "Board Meeting Outcome for Outcome Of Board Meeting Held On 7th July 2025", date: "07 Jul 2025", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/7bf6510c-d495-49a1-9fa7-9b2742a126ce.pdf" },
      { title: "Board Meeting Intimation for Considering Declaration Of Interim Dividend (2nd For FY 2025-26)", date: "29 Jun 2025", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/94dc2923-27b2-4425-8739-d869e79c2e1a.pdf" },
      { title: "Announcement under Regulation 30 (LODR)-Award_of_Order_Receipt_of_Order (Master CMO Retainer Service Agreement)", date: "14 Jun 2025", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/8a61f526-dd3e-4b80-a2d1-69aa31664c13.pdf" },
      { title: "Announcement under Regulation 30 (LODR)-Investor Presentation", date: "11 Jun 2025", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/cafc61e3-0b73-4452-bbc4-964873d75cc3.pdf" },
      { title: "Announcement under Regulation 30 (LODR)-Award_of_Order_Receipt_of_Order (Master CMO Retainer Service Agreement)", date: "11 Jun 2025", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/b027739d-8903-4a88-b91c-fbfc26d20ca2.pdf" },
      { title: "Statement Of Deviation Or Variation In Utilization Of Funds Raised Through Initial Public Offer (IPO) By The Company, For The Half Year Ended 31st March 2025", date: "30 May 2025", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/6bd122b4-6a0e-4d44-80c8-0fcca5ede04a.pdf" },
      { title: "Audited Financial Results Of The Company For The Quarter And Year Ended As On 31st March 2025", date: "30 May 2025", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/28d26fb3-7239-4839-928b-80662e0771b1.pdf" },
      { title: "Board Meeting Outcome for Outcome Of The Board Meeting Held On 30th May 2025", date: "30 May 2025", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/56fdb877-df9d-48e8-b9e8-ed80d73659d2.pdf" },
      { title: "Board Meeting Intimation for Considering And Approving The Audited Financial Results Along With The Auditors Report For The Half Year And Financial Year Ended 31st March 2025 And For Considering Declaration Of Interim Dividend", date: "24 May 2025", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/18ad90d3-7df7-4df6-ac80-b747db320d5a.pdf" },
      { title: "Announcement under Regulation 30 (LODR)-Award_of_Order_Receipt_of_Order (Master CMO Retainer Service Agreement)", date: "12 May 2025", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/4447c4fe-d3a8-4a1d-ba83-835744510a98.pdf" },
      { title: "Format of the Initial Disclosure to be made by an entity identified as a Large Corporate : Annexure A", date: "29 Apr 2025", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/eb9a9f4b-bc1d-43a1-be7a-18b483df65d9.pdf" },
      { title: "Announcement Under Regulation 30 (LODR) For Appointment Of Secretarial Auditor", date: "25 Apr 2025", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/688a1fb6-9c67-42e1-bedc-34d6ff87a800.pdf" },
      { title: "Compliances-Certificate under Reg. 74 (5) of SEBI (DP) Regulations, 2018", date: "15 Apr 2025", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/f2ac8730-7817-4199-8af8-3c88b93b12a7.pdf" },
      { title: "Announcement Under Regulation 30 (LODR) - Launch Of MVP Of Kathai, An AI-Powered Micro-Service Under Mervous AI Suite Of Applications", date: "02 Apr 2025", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/d341f103-df24-443e-8273-c735d3ffad89.pdf" },
      { title: "Closure of Trading Window", date: "27 Mar 2025", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/d2dfcfd2-cb20-4b7b-92fa-31cfe13c2e4c.pdf" },
      { title: "Announcement under Regulation 30 (LODR)-Award_of_Order_Receipt_of_Order (Retainer for CMO Service)", date: "04 Mar 2025", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/129c3127-5363-4d4c-a0c8-b7059fdd862f.pdf" },
      { title: "Compliances-Certificate under Reg. 74 (5) of SEBI (DP) Regulations, 2018", date: "20 Jan 2025", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/23e04370-79e5-463c-9093-ad91ac8f200b.pdf" },
      { title: "Clarification On Price Movement", date: "06 Jan 2025", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/298202c2-5f0e-43ff-9f1e-e546ecee453f.pdf" },
      { title: "Clarification sought from Toss The Coin Ltd", date: "06 Jan 2025 · No attachment", url: "" },
      { title: "Announcement Under Regulation 30 (LODR) For Appointment Of Internal Auditor", date: "27 Dec 2024", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/39d321cc-1354-43b0-bd6e-48beb29b27ed.pdf" },
      { title: "Announcement under Regulation 30 (LODR)-Change in Registered Office Address", date: "27 Dec 2024", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/205a4acf-51f3-4f0b-900b-62d35af42cf8.pdf" },
      { title: "Announcement Under Regulation 30 (LODR) For Shifting Of Registered Office Address", date: "27 Dec 2024", url: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/0e7de598-d757-4e55-8abb-0a9e6b770979.pdf" },
      { title: "Listing of Equity Shares of Toss The Coin Ltd", date: "17 Dec 2024 · No attachment", url: "" },
    ],
  },
  {
    id: "company-updates",
    label: "Company Updates",
    items: [
      { title: "Toss the Coin\u2019s RayAI Featured in VibeCode30, YourStory\u2019s showcase of 30 of India\u2019s best AI-native builders", date: "14 October, 2026", url: "https://www.tossthe.co.in/press/rayai-vibecode30-pr/", action: "Read" },
      { title: "Toss the Coin Rebrands Gambhir Cosmetic Medicine into Lunam\u00e9 to Scale U.S. Nationwide Growth", date: "22 July, 2026", url: "https://www.tossthe.co.in/press/luname-pr/", action: "Read" },
      { title: "Toss the Coin Architects the Brand Identity and Design of SmartWheels GPS", date: "17 April, 2026", url: "https://www.tossthe.co.in/press/smartwheels-pr/", action: "Read" },
      { title: "Toss the Coin Wins Best Brand Guidelines Design at the Economic Times Awards for Design & Creativity 2026", date: "30 March, 2026", url: "https://www.tossthe.co.in/press/et-awards-thoughtfocus-pr/", action: "Read" },
      { title: "Toss the Coin Rebrands ThoughtFocus as a Domain-Driven, AI-Led Innovation Partner", date: "19 March, 2026", url: "https://www.tossthe.co.in/press/thoughtfocus-pr/", action: "Read" },
      { title: "Toss the Coin Repositions Karkhana to Bridge India's Electronics Manufacturing Gap", date: "Feb 26, 2026", url: "https://www.tossthe.co.in/press/karkhana-pr/", action: "Read" },
      { title: "Transcript of the Earnings Conference Call dated 17.11.2025", date: "Nov 17, 2025", url: "https://www.tossthe.co.in/wp-content/themes/ttc-theme/assets/investor/Transcript_Earnings%20Conference%20Call_V4.pdf", action: "PDF" },
      { title: "Intimation for Earnings Conference Call dated 17.11.2025", date: "Nov 17, 2025", url: "https://www.tossthe.co.in/wp-content/themes/ttc-theme/assets/investor/Intimation%20for%20Earning.pdf", action: "PDF" },
      { title: "Recording of the Earnings Conference Call dated 17.11.2025", date: "Nov 17, 2025", url: "https://youtu.be/Bgcl2Vg6UEk", action: "Watch" },
      { title: "Press Release", date: "Nov 13, 2025", url: "https://www.tossthe.co.in/wp-content/themes/ttc-theme/assets/investor/Press%20Release%20_13%20Nov%202025.pdf", action: "PDF" },
      { title: "Key Business Updates", date: "Jun 11, 2025", url: "https://www.tossthe.co.in/wp-content/themes/ttc-theme/assets/investor/Key%20Business%20Updates.pdf", action: "PDF" },
      { title: "Prospectus", date: "Dec 13, 2024", url: "https://www.tossthe.co.in/wp-content/themes/ttc-theme/assets/investor/prospectus.pdf", action: "PDF" },
      { title: "Red Herring Prospectus - Toss the Coin Limited", date: "Dec 03, 2024", url: "https://www.tossthe.co.in/wp-content/themes/ttc-theme/assets/investor/red-herring-prospectus.pdf", action: "PDF" },
      { title: "Draft Red Herring Prospectus - Toss the Coin Limited", date: "July 23, 2024", url: "https://beelinemb.com/wp-content/uploads/2024/07/DRHP_Toss-the-Coin.pdf", action: "PDF" },
    ],
  },
  {
    id: "corporate-governance",
    label: "Corporate Governance",
    items: [
      { title: "Articles of Association", url: "https://www.tossthe.co.in/wp-content/themes/ttc-theme/assets/investor/1.%20Corporate%20Goverance/Articles%20of%20Association.pdf" },
      { title: "Memorandum of Association", url: "https://www.tossthe.co.in/wp-content/themes/ttc-theme/assets/investor/1.%20Corporate%20Goverance/Memorandum%20of%20Association.pdf" },
      { title: "Details of Unpaid Dividend", url: "https://www.tossthe.co.in/wp-content/uploads/2026/05/Details-of-Unpaid-Dividend.pdf" },
      { title: "Half-Yearly Financials Sep 2025", url: "https://www.tossthe.co.in/wp-content/themes/ttc-theme/assets/investor/1.%20Corporate%20Goverance/Half-Yearly%20Financials%20FY%2026.pdf" },
      { title: "Notice to Shareholders", url: "https://www.tossthe.co.in/wp-content/themes/ttc-theme/assets/investor/1.%20Corporate%20Goverance/Notice%20to%20Shareholders.pdf" },
      { title: "Committee of Board of Directors", url: "https://www.tossthe.co.in/wp-content/themes/ttc-theme/assets/investor/1.%20Corporate%20Goverance/1.%20Committee%20of%20Board%20of%20Directors.pdf" },
      { title: "Terms and Conditions for Appointment of Independent Director", url: "https://www.tossthe.co.in/wp-content/themes/ttc-theme/assets/investor/1.%20Corporate%20Goverance/2.Terms%20and%20Conditiond%20for%20appointment%20of%20Idependent%20Director.pdf" },
      { title: "Familiarization Programmes", url: "https://www.tossthe.co.in/wp-content/themes/ttc-theme/assets/investor/1.%20Corporate%20Goverance/3.%20Familization%20Programmes.pdf" },
      { title: "Annual Returns", url: "https://www.tossthe.co.in/wp-content/themes/ttc-theme/assets/investor/Annual%20Returns/FY%202024-25.pdf" },
      { title: "Material Contracts", url: "https://www.tossthe.co.in/wp-content/themes/ttc-theme/assets/investor/Material%20Contracts/1%20MOU.pdf" },
      { title: "Material Documents", url: "https://www.tossthe.co.in/wp-content/themes/ttc-theme/assets/investor/Material%20Documents/2%20COI.pdf" },
    ],
  },
  {
    id: "policies",
    label: "Policies",
    items: [
      { title: "Archival Policy", url: "https://www.tossthe.co.in/wp-content/themes/ttc-theme/assets/investor/2.%20Policies/1.%20Archival%20Policy.pdf" },
      { title: "Code of Business conduct and Ethics", url: "https://www.tossthe.co.in/wp-content/themes/ttc-theme/assets/investor/2.%20Policies/2.%20Code%20of%20Business%20%20conduct%20and%20Ethics.pdf" },
      { title: "Criteria Policy Making payments to Non-Executive Directors", url: "https://www.tossthe.co.in/wp-content/themes/ttc-theme/assets/investor/2.%20Policies/3.%20Criteria%20Policy%20Making%20payments%20to%20Non-%20Executive%20Directors.pdf" },
      { title: "Dividend Distribution Policy", url: "https://www.tossthe.co.in/wp-content/themes/ttc-theme/assets/investor/2.%20Policies/4.%20Dividend%20Distribution%20Policy.pdf" },
      { title: "Policy for Determinations of Materiality and Disclosure of Information", url: "https://www.tossthe.co.in/wp-content/themes/ttc-theme/assets/investor/2.%20Policies/5.%20Policy%20for%20Determinations%20of%20Materilality%20and%20Disclosure%20of%20Information.pdf" },
      { title: "POSH Policy", url: "https://www.tossthe.co.in/wp-content/themes/ttc-theme/assets/investor/2.%20Policies/6.%20POSH%20Policy.pdf" },
      { title: "Related Party Transaction Policy", url: "https://www.tossthe.co.in/wp-content/themes/ttc-theme/assets/investor/2.%20Policies/7.%20Related%20Part%20Transaction%20Policy.pdf" },
      { title: "Risk Management Policy", url: "https://www.tossthe.co.in/wp-content/themes/ttc-theme/assets/investor/2.%20Policies/8.%20Risk%20Management%20Policy.pdf" },
      { title: "Whistle Blower Policy", url: "https://www.tossthe.co.in/wp-content/themes/ttc-theme/assets/investor/2.%20Policies/9.%20Whistle%20Blower%20Policy.pdf" },
    ],
  },
  {
    id: "grievance-cell",
    label: "Grievance Cell",
    items: [
      { title: "Grievance Cell", url: "https://www.tossthe.co.in/wp-content/themes/ttc-theme/assets/investor/3.%20Grivence%20Cell/GRIVENCE%20CELL.pdf" },
    ],
  },
  {
    id: "shareholding-pattern",
    label: "Shareholding Pattern",
    items: [
      { title: "Shareholding Pattern as on 31.03.2026", url: "https://www.tossthe.co.in/wp-content/themes/ttc-theme/assets/investor/4.%20Shareholding%20Pattern/Shareholdings_31.03.2026.pdf" },
      { title: "Shareholding Pattern", url: "https://www.tossthe.co.in/wp-content/themes/ttc-theme/assets/investor/4.%20Shareholding%20Pattern/Shareholding%20Pattern.pdf" },
    ],
  },
];

// Dropdown navigation
const dropdownItems = Array.from(document.querySelectorAll(".nav-item.has-dropdown"));
function closeAllDropdowns(except = null) {
  dropdownItems.forEach((item) => {
    if (item === except) return;
    item.classList.remove("is-open");
    const btn = item.querySelector(".nav-dropdown-trigger");
    if (btn) btn.setAttribute("aria-expanded", "false");
  });
}
dropdownItems.forEach((item) => {
  const trigger = item.querySelector(".nav-dropdown-trigger");
  if (!trigger) return;
  trigger.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    const willOpen = !item.classList.contains("is-open");
    closeAllDropdowns(item);
    item.classList.toggle("is-open", willOpen);
    trigger.setAttribute("aria-expanded", String(willOpen));
  });
});
document.addEventListener("click", (e) => {
  if (!e.target.closest(".nav-item.has-dropdown")) closeAllDropdowns();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeAllDropdowns();
});

// Header light/dark sync
const siteHeader = document.getElementById("siteHeader");
const themedSections = Array.from(document.querySelectorAll("[data-header-theme]"));
function syncHeaderTheme() {
  const probeY = 48;
  let onLight = false;
  for (let i = 0; i < themedSections.length; i++) {
    const rect = themedSections[i].getBoundingClientRect();
    if (rect.top <= probeY && rect.bottom > probeY) {
      onLight = themedSections[i].getAttribute("data-header-theme") === "light";
      break;
    }
  }
  siteHeader?.classList.toggle("is-on-light", onLight);
}
window.addEventListener("scroll", syncHeaderTheme, { passive: true });
window.addEventListener("resize", syncHeaderTheme, { passive: true });
syncHeaderTheme();

// Tabbed Investor Documents Hub
const tablist = document.getElementById("invTablist");
const panel = document.getElementById("invPanel");
const searchWrap = document.getElementById("invSearchWrap");
const searchInput = document.getElementById("invSearchInput");

let activeId = TABS[0].id;
let query = "";

function countTab(tab) {
  if (tab.groups) return tab.groups.reduce((sum, g) => sum + g.items.length, 0);
  return tab.items.length;
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}

function renderRow(item) {
  const dateHtml = item.date ? `<span class="inv-row-meta">${escapeHtml(item.date)}</span>` : "";
  const actionHtml = item.url
    ? `<a class="inv-row-link" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.action || "PDF")} <span aria-hidden="true">&nearr;</span></a>`
    : `<span class="inv-row-none">No attachment</span>`;
  return `<li class="inv-row"><div class="inv-row-main"><span class="inv-row-title">${escapeHtml(item.title)}</span>${dateHtml}</div>${actionHtml}</li>`;
}

function renderPanel() {
  const tab = TABS.find((t) => t.id === activeId) || TABS[0];
  if (searchWrap) searchWrap.hidden = !tab.searchable;
  const q = tab.searchable ? query.trim().toLowerCase() : "";

  let html = `<h3 class="inv-panel-title">${escapeHtml(tab.label)}</h3>`;
  if (tab.groups) {
    html += tab.groups
      .map((g) => `<h4 class="inv-group-title">${escapeHtml(g.heading)}</h4><ul class="inv-list">${g.items.map(renderRow).join("")}</ul>`)
      .join("");
  } else {
    const filtered = q
      ? tab.items.filter((i) => i.title.toLowerCase().includes(q) || (i.date || "").toLowerCase().includes(q))
      : tab.items;
    html += filtered.length
      ? `<ul class="inv-list">${filtered.map(renderRow).join("")}</ul>`
      : `<p class="inv-empty">No announcements match &ldquo;${escapeHtml(query)}&rdquo;.</p>`;
  }
  panel.innerHTML = html;
}

function renderTabs() {
  tablist.innerHTML = TABS.map(
    (tab) =>
      `<button type="button" role="tab" aria-selected="${tab.id === activeId}" class="inv-tab${tab.id === activeId ? " is-active" : ""}" data-tab-id="${tab.id}"><span>${escapeHtml(tab.label)}</span><span class="inv-tab-count">(${countTab(tab)})</span></button>`
  ).join("");
  tablist.querySelectorAll(".inv-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeId = btn.getAttribute("data-tab-id");
      query = "";
      if (searchInput) searchInput.value = "";
      renderTabs();
      renderPanel();
    });
  });
}

searchInput?.addEventListener("input", () => {
  query = searchInput.value;
  renderPanel();
});

renderTabs();
renderPanel();
