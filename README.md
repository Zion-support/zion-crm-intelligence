# Zion CRM Intelligence

A CRM workflow planning guide and local handoff checklist in the [Zion Tech Group](https://ziontechgroup.com/) apps network.

Live: https://crm-intelligence.ziontechgroup.com/

The checklist turns five user-confirmed checkpoints into ordered remaining actions and a plain text brief. Users can copy the brief, print it with the guide or clear their selections. If automatic clipboard access is unavailable, the brief is selected for manual copying. The guide remains available with JavaScript disabled; interactive controls stay disabled.

The checklist runs only in the page, does not save selections and makes no network requests. It does not request contact details, connect to a CRM, verify CRM data, score leads, authorize an order or send messages.

## Deployment and navigation

GitHub Pages serves the self-contained index.html from main. No application build or external runtime assets are required. CNAME keeps the existing custom domain.

Use absolute navigation links so they work on the custom domain. Related resources: [app catalog](https://ziontechgroup.com/apps/), [free online Discovery](https://ziontechgroup.com/en/discovery/), and [AI Form Builder planning guide](https://ziontechgroup.com/ai-form-builder/).

After a source change, confirm the Pages run for the merged commit and check the public HTML before reporting publication. Review desktop/mobile layout, keyboard navigation, copy fallback and print styling in a browser when available.

## Rule checks

Run `node --test tests/handoff.test.cjs`. The tests use Node built-ins to execute the exact review rules embedded in the deployed HTML. They cover initial/partial/complete handoffs, priority order, strict confirmations, unknown fields, input preservation and summary contents. No package installation is required.
