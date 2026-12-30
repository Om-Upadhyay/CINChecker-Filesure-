#Development prompts
This file records the exact user prompts used to direct development of this project.

“I need to build a CIN and LLPIN checker for my FileSure placement assignment. First inspect the existing repository and the requirements. Build this as a clean, responsive React + TypeScript application using Vite. Keep it frontend-only unless a backend is genuinely necessary. Set up the project structure, dependencies and basic application layout. Also create CODEX_PROMPTS.md to document the exact prompts I use during development. Keep the implementation simple, reliable and suitable for a professional business audience. Don't add unnecessary features or overengineer anything.”

The initial implementation is ready. Now focus on making the validation logic accurate and complete.

Research the CIN and LLPIN formats and implement their validation and parsing properly. For CINs, extract listing status, industry code, state, incorporation year, company type and registration number. For LLPINs, validate their structure and identify them separately.

Use authoritative MCA references wherever possible. Validate each line independently and provide clear reasons for invalid inputs. Handle lowercase entries, extra spaces, duplicates, blank lines and mixed CIN/LLPIN inputs.

Do not invent company information or claim live MCA verification. Clearly distinguish decoded identifier information from actual company registry information.

Keep the existing UI intact unless changes are necessary. Add tests for valid and invalid examples. Also update CODEX_PROMPTS.md with this exact prompt.

Now focus on the final user interface. Make the application look like a polished professional product that could be used by accountants, lawyers and business owners.
Improve the existing design with:

A clean header and clear product identity.
A short explanation of what the checker does.
A large multiline input area with example CINs and LLPINs.
A prominent Check button.
Well-organized result cards or a responsive results table.
Clear valid and invalid indicators with readable error messages.
Separate visual identification for CINs and LLPINs.
Empty, loading and error states.
Clear input and copy results functionality.
CSV export of results.
Ensure the layout works properly on both mobile and desktop. Use professional typography, consistent spacing and a restrained colour palette. Keep the interface simple and intuitive without unnecessary animations or features.

Preserve the existing validation logic. Do not introduce fake company data or claim MCA verification.

Update CODEX_PROMPTS.md with this exact prompt.

The project is complete, tested on desktop and mobile, and the production build is successful.
I have already created a public GitHub repository:

https://github.com/Om-Upadhyay/CINChecker-Filesure-

I also have the Vercel integration connected. Now I want to publish this application.

Please complete the following tasks:

Review the final project files and Git status.
Ensure README.md, CODEX_PROMPTS.md, package-lock.json and .gitignore are included.
Ensure node_modules, dist, credentials and unnecessary files are excluded.
Check that ai-chats exists and leave it ready for the original AI conversation exports. Do not fabricate transcripts.
Initialize Git if needed and connect the existing project to the GitHub repository above.
Push the complete project to the existing main branch. Do not create another repository.
Verify the files and latest commit on GitHub.
Use the connected Vercel integration to import and deploy this GitHub repository.
Configure the framework as Vite, the build command as npm run build, and the output directory as dist.
Wait for the deployment result, verify that the deployment is successful, and open the public URL to check that the application loads.
Report the GitHub URL, deployment URL, commit hash and actual deployment status.
Do not modify the working application functionality or redesign anything. Do not force-push or overwrite existing repository content without checking first. If authentication, permissions or configuration prevent an operation, tell me exactly what needs my attention.

Also append this exact prompt to CODEX_PROMPTS.md without changing previous prompts.

The UI and core functionality are implemented. Now perform a final quality review against the FileSure assignment.
Check the CIN and LLPIN validation logic carefully, especially field extraction, allowed formats, state codes, company type codes and invalid inputs. Test valid CINs, valid LLPINs, incorrect lengths, invalid characters, unsupported codes, empty input, duplicate entries, mixed inputs and very long input.

Run all existing tests and add any essential missing test cases. Check the CSV export, copy results, clear button and responsive layout.

Fix any actual bugs you discover without changing working functionality unnecessarily. Check for TypeScript errors, console errors and unused code. Run a production build if dependencies are available. If npm is still unavailable, report the exact blocker rather than claiming the build succeeded.

Update CODEX_PROMPTS.md with this exact prompt and provide a concise summary of the tests, fixes and remaining limitations.

The application and validation logic are complete. Before preparing the final submission, I want to resolve the npm installation issue and verify that everything works.
Please focus only on the following:

Diagnose why npm install is failing with getaddrinfo ENOTFOUND registry.npmjs.org.
Check the npm registry configuration, DNS resolution, proxy settings and network connectivity.
Identify whether the issue is caused by the local environment, npm configuration or network access.
Fix any npm configuration issues you can safely resolve. Do not modify system network settings or make unrelated system changes without asking me.
Retry dependency installation and ensure package-lock.json is consistent with package.json.
Run the existing tests and resolve any dependency-related issues.
Run npm run build and fix any TypeScript or production build errors.
If the network itself is unavailable, clearly explain the remaining manual steps instead of attempting unreliable workarounds.
Do not change the existing application design, validation logic or add features. Once the issue is resolved, report the commands executed and their actual results.

Also update CODEX_PROMPTS.md with this exact prompt in the correct order. Keep all previously recorded prompts unchanged.

I manually tested the application and noticed that duplicate CIN entries are all displayed as valid without any indication that they are duplicates.
Please inspect the existing duplicate detection logic. Make sure duplicates are detected using normalized identifiers, so lowercase and uppercase versions, extra spaces and optional LLPIN hyphens are treated as the same identifier.

Clearly mark repeated entries in the results without treating them as structurally invalid. Preserve the original validation results and input line numbers. Also ensure the duplicate information appears consistently in copy results and CSV export.

Add tests for duplicate CINs and LLPINs, including different casing, whitespace and hyphenation.

Do not change the UI design or unrelated functionality. Update CODEX_PROMPTS.md with this exact prompt.

I have manually tested the application on desktop and mobile, and everything is working correctly.
I now want to prepare the project for submission.

Please:

Review the final Git status and check that all required files are present.
Verify README.md and CODEX_PROMPTS.md.
Ensure ai-chats is present and ready for my original AI conversation exports.
Verify .gitignore and ensure node_modules, dist and sensitive files are excluded.
Check Vercel deployment configuration.
Provide the exact Git commands to push this project to a new public GitHub repository.
Provide the deployment steps for Vercel.
Do not change working application code or add features. Do not create repositories, push code or deploy without my confirmation. Do not fabricate AI chat transcripts.

Update CODEX_PROMPTS.md with this exact prompt.
