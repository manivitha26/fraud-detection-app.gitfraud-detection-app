# 🛡️ FraudShield Pro v2.0

> An Advanced AI-Driven Real-Time Fraud Detection & Payment Monitoring Platform.

![FraudShield Pro Dashboard](https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=1200&h=400)

## 📖 Project Description

FraudShield Pro is a high-fidelity, real-time web application that simulates a modern enterprise-grade financial security dashboard. It acts as an interactive command center for monitoring digital transactions, intercepting suspicious activities, and visualizing fraud trends. 

The core of the platform is an embedded, client-side Machine Learning ensemble that evaluates transactions in real-time. By combining simulated traditional machine learning (Random Forest, XGBoost, Neural Networks) with Adaptive Behavior Analysis (ABA), the system assigns dynamic risk scores to every transaction. If a transaction crosses the high-risk threshold, the system automatically blocks it and generates a live alert.

This application is built entirely using front-end technologies (Vanilla JS, HTML5, CSS3) and emphasizes a premium, highly responsive user experience using modern design paradigms like glassmorphism and data visualization through Chart.js.

---

## 🏗️ System Architecture

The following diagram illustrates the simulated architecture of FraudShield Pro, showcasing how a transaction is processed from the UI down to the ML inference engine.

```mermaid
graph TD
    UI[Frontend Dashboard UI] --> |Transaction Request| TM[Transaction Manager]
    TM --> |Raw Data| ML[ML Ensemble Engine]
    TM --> |User Context| ABA[Adaptive Behavior Analysis]
    
    subgraph AI Risk Assessment
        ML --> |Model Outputs| Score[Aggregator]
        ABA --> |Behavioral Flags| Score
    end
    
    Score --> |Risk Score 0-100| RuleEngine{Risk Evaluation}
    
    RuleEngine --> |Score < 30| Safe[Process Payment]
    RuleEngine --> |30 <= Score < 70| Review[Flag for OTP/Review]
    RuleEngine --> |Score >= 70| Block[Block Transaction]
    
    Safe --> Log[(Local Transaction Log)]
    Review --> OTP[OTP Verification UI]
    Block --> Alert[Live Dashboard Alert]
    OTP --> Log
```

---

## 🔍 Fraud Detection Workflow

When a user initiates a UPI payment or a transaction is scanned via the real-time radar, the system follows this exact evaluation workflow:

```mermaid
sequenceDiagram
    participant User
    participant App as FraudShield UI
    participant ABA as Behavior Analysis
    participant ML as ML Ensemble
    
    User->>App: Submits ₹50,000 Payment
    App->>App: Displays Scanning Radar Overlay
    
    App->>ABA: Request Behavioral Context
    ABA-->>App: Flags: High Amount, Unusual Time
    
    App->>ML: Evaluate Transaction Data
    ML-->>App: Scores: Random Forest (75%), NN (82%)
    
    App->>App: Calculate Final Risk Score (79%)
    
    alt Risk >= 70
        App-->>User: 🚨 Transaction Blocked
    else Risk between 30 and 69
        App-->>User: ⚠️ Request OTP / Biometrics
    else Risk < 30
        App-->>User: ✅ Transaction Successful
    end
```

---

## ✨ Key Features

### 🔐 Next-Gen Authentication
*   **Neural Network Canvas:** Dynamic, interactive node-based background that reacts to cursor movements.
*   **Biometric Simulations:** High-fidelity UI modals for Fingerprint and Face ID scanning logic.
*   **OTP Authorization:** Secure 6-digit OTP verification system with live circular SVG countdown timers.
*   **Live Password Strength:** Real-time analysis of password complexity with dynamic color feedback.

### 📊 Real-Time Dashboard
*   **Advanced Analytics:** Integration with Chart.js providing 7 distinct real-time data visualizations (Fraud Types, Transaction Trends, Geo-distribution, ML Performance).
*   **Glassmorphism UI:** Premium dark-navy styling with deep frosted glass effects and glowing neon accents.
*   **Live KPI Grid:** Real-time updating metrics displaying transaction volume, intercepted fraud amounts, and model accuracy.
*   **Persistent Threat Feed:** Continuously streaming transaction log categorizing payments by ML-calculated risk scores.

### 📱 3D UPI Monitor
*   **Phone Simulator:** A 3D interactive mobile phone UI embedded directly into the dashboard.
*   **Smart Contact Picker:** Quick-select avatars to simulate real-world payment flows.
*   **Radar Scanning Overlay:** Real-time "scanning" animation intercepting the payment request before processing.
*   **Geotag Security:** Toggleable geographic tracking parameter that directly influences the ABA fraud calculation.

---

## 🛠️ Technology Stack

*   **Frontend HTML/CSS:** Pure HTML5 and Vanilla CSS3. Heavily utilizes custom properties (variables), Flexbox/Grid, CSS Keyframe Animations, and Backdrop Filters.
*   **Frontend Logic:** Vanilla JavaScript (ES6+).
*   **Data Visualization:** Chart.js
*   **Icons:** FontAwesome 6

