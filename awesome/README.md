# Awesome Trustworthy Algorithms

A curated list of tools, standards, papers and books for building algorithms that deserve the trust we place in them.

The list is organized by the 23 properties, in three dimensions, of the framework [What makes algorithms trustworthy?](https://trustworthy-algorithms.com/framework). Each property answers one question about an algorithm. The list covers algorithms in general, not only machine learning.

## Contents

- [Frameworks, standards and regulation](#frameworks-standards-and-regulation)
- [Technical dimension](#technical-dimension)
  - [Containment](#containment)
  - [Correctness](#correctness)
  - [Efficiency](#efficiency)
  - [Integrity](#integrity)
  - [Observability](#observability)
  - [Privacy](#privacy)
  - [Provenance](#provenance)
  - [Resilience](#resilience)
  - [Reversibility](#reversibility)
  - [Robustness](#robustness)
  - [Safety](#safety)
  - [Security](#security)
- [Socio-technical dimension](#socio-technical-dimension)
  - [Communication](#communication)
  - [Explainability](#explainability)
  - [Interpretability](#interpretability)
  - [Reliance](#reliance)
  - [Supervision](#supervision)
- [Social dimension](#social-dimension)
  - [Accessibility](#accessibility)
  - [Accountability](#accountability)
  - [Autonomy](#autonomy)
  - [Beneficence](#beneficence)
  - [Contestability](#contestability)
  - [Fairness](#fairness)

## Frameworks, standards and regulation

- [Ethics Guidelines for Trustworthy AI](https://digital-strategy.ec.europa.eu/en/library/ethics-guidelines-trustworthy-ai) *(Guideline)*: The European Commission's High-Level Expert Group on AI: seven requirements for lawful, ethical and robust AI (2019).
- [NIST AI Risk Management Framework (AI RMF 1.0)](https://www.nist.gov/itl/ai-risk-management-framework) *(Standard)*: Voluntary framework to govern, map, measure and manage the risks of AI systems, with characteristics of trustworthy AI.
- [ISO/IEC TR 24028:2020](https://www.iso.org/standard/77608.html) *(Standard)*: Overview of trustworthiness in AI: transparency, controllability, threats, and how to assess reliability, safety, security and privacy.
- [ISO/IEC 42001:2023](https://www.iso.org/standard/81230.html) *(Standard)*: Management system for organizations that develop or use AI.
- [EU Artificial Intelligence Act (Regulation (EU) 2024/1689)](https://eur-lex.europa.eu/eli/reg/2024/1689/oj) *(Regulation)*: Risk-based European law on AI, with obligations on data, documentation, transparency, human oversight, accuracy, robustness and cybersecurity.
- [OECD AI Principles](https://oecd.ai/en/ai-principles) *(Guideline)*: Intergovernmental principles for trustworthy AI adopted by OECD members and partners.

## Technical dimension

### Containment

*How far can a failure or a compromise spread?* ([About this property](https://trustworthy-algorithms.com/properties/containment))

- [NIST SP 800-207: Zero Trust Architecture](https://csrc.nist.gov/pubs/sp/800/207/final) *(Standard)*: Architecture in which no component is trusted by default, limiting how far a compromise can spread.
- [gVisor](https://github.com/google/gvisor) *(Tool)*: Application kernel that isolates containers from the host.

### Correctness

*Does it do what its specification requires under nominal conditions, reproducibly?* ([About this property](https://trustworthy-algorithms.com/properties/correctness))

- [Dafny](https://github.com/dafny-lang/dafny) *(Tool)*: Programming language with a built-in verifier: specifications and proofs of correctness checked as you write the code.
- [TLA+](https://lamport.azurewebsites.net/tla/tla.html) *(Tool)*: Specification language and model checker for concurrent and distributed algorithms.
- [Hypothesis](https://github.com/HypothesisWorks/hypothesis) *(Tool)*: Property-based testing for Python: generates inputs that try to break the properties a function should satisfy.
- [learnalgorithms.dev](https://learnalgorithms.dev/) *(Course)*: Open course on algorithm design and analysis, including correctness arguments and complexity.

### Efficiency

*Does it achieve its function within bounds of time, memory, and energy?* ([About this property](https://trustworthy-algorithms.com/properties/efficiency))

- [CodeCarbon](https://github.com/mlco2/codecarbon) *(Tool)*: Estimates the energy use and carbon emissions of running code.
- [MLPerf benchmarks (MLCommons)](https://mlcommons.org/benchmarks/) *(Benchmark)*: Industry benchmarks of training and inference performance, including power.
- [Energy and Policy Considerations for Deep Learning in NLP](https://arxiv.org/abs/1906.02243) *(Paper)*: Strubell, Ganesh and McCallum (2019): the energy and carbon cost of training large models.

### Integrity

*Do data and computations remain free of corruption and unauthorized change?* ([About this property](https://trustworthy-algorithms.com/properties/integrity))

- [Sigstore](https://www.sigstore.dev/) *(Tool)*: Signing and transparency log for software artifacts, so that tampering can be detected.
- [in-toto](https://in-toto.io/) *(Tool)*: Framework to verify that every step of a software supply chain was carried out as intended.

### Observability

*Can its internal state be inferred from outside while it runs?* ([About this property](https://trustworthy-algorithms.com/properties/observability))

- [OpenTelemetry](https://opentelemetry.io/) *(Tool)*: Vendor-neutral standard and tools for traces, metrics and logs.
- [Evidently](https://github.com/evidentlyai/evidently) *(Tool)*: Open-source monitoring of data drift and model quality in production.

### Privacy

*Does it limit what can be learned about a person from it?* ([About this property](https://trustworthy-algorithms.com/properties/privacy))

- [The Algorithmic Foundations of Differential Privacy](https://doi.org/10.1561/0400000042) *(Book)*: Dwork and Roth (2014): the reference text on differential privacy.
- [OpenDP](https://opendp.org/) *(Tool)*: Community library of vetted differential privacy algorithms.
- [Opacus](https://github.com/pytorch/opacus) *(Tool)*: Training PyTorch models with differential privacy.

### Provenance

*Where does each data item or model come from, and under which conditions may it be used?* ([About this property](https://trustworthy-algorithms.com/properties/provenance))

- [SLSA](https://slsa.dev/) *(Standard)*: Supply-chain Levels for Software Artifacts: levels of assurance about how an artifact was built.
- [C2PA](https://c2pa.org/) *(Standard)*: Open standard to attach verifiable provenance (content credentials) to images, video and documents.
- [Datasheets for Datasets](https://doi.org/10.1145/3458723) *(Paper)*: Gebru et al. (2021): a standard set of questions documenting how a dataset was created and may be used.

### Resilience

*Does it keep its essential function and recover when components fail?* ([About this property](https://trustworthy-algorithms.com/properties/resilience))

- [Site Reliability Engineering books](https://sre.google/books/) *(Book)*: Google's books on running reliable systems, free to read online.
- [Chaos Monkey](https://github.com/Netflix/chaosmonkey) *(Tool)*: Randomly terminates instances in production to check that services survive failures.

### Reversibility

*Can the effects of an action be undone, returning to a valid state?* ([About this property](https://trustworthy-algorithms.com/properties/reversibility))

- [Sagas](https://doi.org/10.1145/38713.38742) *(Paper)*: Garcia-Molina and Salem (1987): long-lived transactions undone through compensating actions.
- [Event Sourcing](https://martinfowler.com/eaaDev/EventSourcing.html) *(Guide)*: Storing every change as an event, so that past states can be rebuilt and changes reverted.

### Robustness

*Does output quality hold under noisy, unexpected, or shifted inputs?* ([About this property](https://trustworthy-algorithms.com/properties/robustness))

- [Adversarial Robustness Toolbox](https://github.com/Trusted-AI/adversarial-robustness-toolbox) *(Tool)*: Attacks, defences and robustness metrics for machine learning models.
- [RobustBench](https://robustbench.github.io/) *(Benchmark)*: Standardized leaderboard of adversarial robustness.
- [WILDS](https://wilds.stanford.edu/) *(Benchmark)*: Datasets with real distribution shifts, to test models beyond their training conditions.

### Safety

*Does it avoid causing unacceptable harm to people, organizations, or the environment?* ([About this property](https://trustworthy-algorithms.com/properties/safety))

- [Concrete Problems in AI Safety](https://arxiv.org/abs/1606.06565) *(Paper)*: Amodei et al. (2016): five practical research problems on accidents in machine learning systems.
- [ISO 26262 (road vehicles, functional safety)](https://www.iso.org/standard/68383.html) *(Standard)*: Framework for the functional safety of electrical and electronic systems in cars, a model for safety-critical software.

### Security

*Does it resist someone who deliberately tries to exploit it?* ([About this property](https://trustworthy-algorithms.com/properties/security))

- [OWASP Top 10 for LLM Applications](https://genai.owasp.org/llm-top-10/) *(Guide)*: Community list of the most critical security risks of applications built on large language models.
- [MITRE ATLAS](https://atlas.mitre.org/) *(Guide)*: Knowledge base of tactics and techniques used in attacks on AI systems.

## Socio-technical dimension

### Communication

*Do users know what the system does, what it cannot do, and when they are interacting with it?* ([About this property](https://trustworthy-algorithms.com/properties/communication))

- [Model Cards for Model Reporting](https://doi.org/10.1145/3287560.3287596) *(Paper)*: Mitchell et al. (2019): short documents stating what a model is for, how it was evaluated and its limits.
- [People + AI Guidebook](https://pair.withgoogle.com/guidebook/) *(Guide)*: Google PAIR's guidance on designing AI products people understand, including mental models and expectations.

### Explainability

*Can it give those who need them the reasons for a specific output?* ([About this property](https://trustworthy-algorithms.com/properties/explainability))

- [SHAP](https://github.com/shap/shap) *(Tool)*: Explanations of individual predictions based on Shapley values.
- [LIME](https://github.com/marcotcr/lime) *(Tool)*: Local surrogate models that explain individual predictions of any classifier.
- [Captum](https://github.com/pytorch/captum) *(Tool)*: Attribution methods for PyTorch models.

### Interpretability

*Can an expert read the model and anticipate its behavior without approximations?* ([About this property](https://trustworthy-algorithms.com/properties/interpretability))

- [Interpretable Machine Learning](https://christophm.github.io/interpretable-ml-book/) *(Book)*: Christoph Molnar's free book on interpretable models and explanation methods.
- [InterpretML](https://github.com/interpretml/interpret) *(Tool)*: Glass-box models (such as Explainable Boosting Machines) that can be read directly.
- [Stop explaining black box machine learning models for high stakes decisions](https://doi.org/10.1038/s42256-019-0048-x) *(Paper)*: Rudin (2019): the case for interpretable models instead of explaining opaque ones.

### Reliance

*Do people depend on the system as much as it warrants, no more and no less?* ([About this property](https://trustworthy-algorithms.com/properties/reliance))

- [Trust in Automation: Designing for Appropriate Reliance](https://doi.org/10.1518/hfes.46.1.50_30392) *(Paper)*: Lee and See (2004): the classic review on why people over- or under-rely on automation.
- [Guidelines for Human-AI Interaction](https://doi.org/10.1145/3290605.3300233) *(Paper)*: Amershi et al. (2019): 18 validated design guidelines, several about setting expectations.

### Supervision

*Can people intervene, override, or stop the system in time?* ([About this property](https://trustworthy-algorithms.com/properties/supervision))

- [Ironies of Automation](https://doi.org/10.1016/0005-1098(83)90046-8) *(Paper)*: Bainbridge (1983): why automating a task can make the human supervisor's job harder, not easier.
- [EU AI Act, Article 14: Human oversight](https://eur-lex.europa.eu/eli/reg/2024/1689/oj) *(Regulation)*: Requirement that high-risk AI systems can be effectively overseen, overridden and stopped by people.

## Social dimension

### Accessibility

*Can people with diverse abilities use it on equal terms?* ([About this property](https://trustworthy-algorithms.com/properties/accessibility))

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/) *(Standard)*: The W3C recommendation for accessible web content.
- [axe-core](https://github.com/dequelabs/axe-core) *(Tool)*: Automated accessibility testing engine for websites.

### Accountability

*Is someone identifiably responsible for each decision, and can a third party verify it?* ([About this property](https://trustworthy-algorithms.com/properties/accountability))

- [Closing the AI Accountability Gap](https://doi.org/10.1145/3351095.3372873) *(Paper)*: Raji et al. (2020): an end-to-end framework for internal algorithmic auditing.
- [AI Incident Database](https://incidentdatabase.ai/) *(Dataset)*: Collection of real-world harms and near harms caused by AI systems.

### Autonomy

*Can affected people decide for themselves, free of manipulation by the system?* ([About this property](https://trustworthy-algorithms.com/properties/autonomy))

- [Deceptive Patterns](https://www.deceptive.design/) *(Guide)*: Catalogue of interface tricks that push people into choices they did not intend.
- [Digital Services Act, Article 25](https://eur-lex.europa.eu/eli/reg/2022/2065/oj) *(Regulation)*: Ban on online interfaces that deceive or manipulate users or impair their free and informed decisions.

### Beneficence

*Is its cumulative effect on society and the environment positive?* ([About this property](https://trustworthy-algorithms.com/properties/beneficence))

- [Tackling Climate Change with Machine Learning](https://doi.org/10.1145/3485128) *(Paper)*: Rolnick et al. (2022): where machine learning can help to reduce emissions and adapt to climate change.
- [AI for Good (ITU)](https://aiforgood.itu.int/) *(Initiative)*: United Nations platform that connects AI projects with the Sustainable Development Goals.
- [algoritmoazul.com](https://algoritmoazul.com/) *(Outreach)*: Spanish-language outreach on how computing helps to study and protect the ocean.

### Contestability

*Can an affected person challenge a decision and obtain a review?* ([About this property](https://trustworthy-algorithms.com/properties/contestability))

- [Contestable AI by Design: Towards a Framework](https://doi.org/10.1007/s11023-022-09611-z) *(Paper)*: Alfrink et al. (2022): system features and development practices that make AI decisions open to dispute.
- [GDPR, Article 22](https://eur-lex.europa.eu/eli/reg/2016/679/oj) *(Regulation)*: Right not to be subject to solely automated decisions, and to contest them.

### Fairness

*Does it treat people and groups without unjustified discrimination?* ([About this property](https://trustworthy-algorithms.com/properties/fairness))

- [Fairness and Machine Learning](https://fairmlbook.org/) *(Book)*: Barocas, Hardt and Narayanan: free textbook on the limitations and opportunities of fairness in ML.
- [Fairlearn](https://github.com/fairlearn/fairlearn) *(Tool)*: Assessment and mitigation of unfairness in machine learning models.
- [AI Fairness 360](https://github.com/Trusted-AI/AIF360) *(Tool)*: Metrics and bias mitigation algorithms across the ML pipeline.

## Contributing

Suggestions are welcome through an issue or a pull request. Each entry should be freely accessible or a recognized standard, actively maintained if it is a tool, and come with one sentence saying what it is useful for.

## License

[CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Maintained by [Vicente García Díaz](https://www.vicentegarciadiaz.com) as part of [trustworthy-algorithms.com](https://trustworthy-algorithms.com).
