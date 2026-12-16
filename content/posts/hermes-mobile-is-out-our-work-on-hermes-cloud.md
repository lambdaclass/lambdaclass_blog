+++
title = "Hermes Mobile is out: our work on Hermes Cloud"
date = 2026-12-16
path = "hermes-mobile-is-out-our-work-on-hermes-cloud"
slug = "hermes-mobile-is-out-our-work-on-hermes-cloud"
description = "What we built with Nous Research in Hermes Cloud, the service that hosts the agents you create from the new mobile app."

[taxonomies]
tag = ["Machine Learning"]

[extra]
authors = ["LambdaClass"]
feature_image = "/images/2026/hermes-mobile-is-out-our-work-on-hermes-cloud/cover.jpg"
math = false
+++

*What we built with Nous Research in Hermes Cloud, the service that hosts the agents you create from the new mobile app.*

On December 16, [Nous Research](https://nousresearch.com/) released [Hermes Mobile](https://hermesagent.com/mobile) for iOS and Android, following the beta it [introduced at NousCon](https://blog.lambdaclass.com/lambdaclass-at-nouscon-2026-hermes-agent-goes-mobile/). You can now set up and use [Hermes Agent](https://github.com/NousResearch/hermes-agent) entirely from your phone. When you create a new agent in the app, [Hermes Cloud](https://hermesagent.com/cloud) starts a virtual machine for you with Hermes already installed. The agent runs on that machine, so it can keep working even after you close the app.

At LambdaClass, we helped build the infrastructure that makes this possible. Our work on Hermes Cloud started in the [Nous Portal](https://portal.nousresearch.com/). Together with the Nous team, we built the first version of the service so users could create and manage hosted agents from a browser. We later added support for sharing agents with teammates and giving each team member their own agent based on a common template.

The first version ran on a single cloud provider. We refactored the code that manages virtual machines to support several providers through a common interface. The mobile release was the biggest test for this infrastructure so far. Anyone can download the app, pick a plan and get an agent on Hermes Cloud automatically, so every new subscriber means one more virtual machine. To prepare, we built a load balancer to distribute new agents across those providers as more people sign up. We also worked on automating updates across the fleet so busy agents could finish their tasks before updating, and added tests to verify that users’ files survive an update on each provider.

Our [collaboration with Nous](https://blog.lambdaclass.com/lambdas-new-strategic-partnership-with-nous-research-decentralized-artificial-intelligence/) began with Psyche, a decentralized network for training AI models. We’ve enjoyed working with the Nous team ever since. One of the reasons is our shared commitment to open source. Improvements we made to [speed up startup](https://github.com/NousResearch/hermes-agent/pull/146207) and [reduce the time and disk space needed for updates](https://github.com/NousResearch/hermes-agent/pull/148532) also benefit people running the Hermes Agent Docker image on their own machines. The startup fix removed a rebuild that took about 90 seconds on a new hosted agent’s first boot.

Congratulations to everyone at Nous Research on the release! We’re proud of what we’ve built together and look forward to continuing our work on Hermes.
