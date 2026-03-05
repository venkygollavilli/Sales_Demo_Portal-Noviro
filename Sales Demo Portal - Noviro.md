**Application Catalog Web App**  
Functional & Non-Functional Requirements Document

**1\. Purpose of the System**  
The purpose of this web application is to provide a centralized catalog of all applications running across various servers. It helps sales and demo teams quickly identify available applications, view their status, access the applications, and watch demo videos.

**2\. Target Users**  
\- Sales Team  
\- Pre-Sales / Demo Team  
\- Internal Technical Team (Admin users)

**3\. Functional Requirements**

**3.1 Application Catalog**  
The system shall display a list of all applications. Each application entry shall include:  
\- Application Name  
\- Short Description  
\- Application URL  
\- Demo Video URL (Drive link)  
\- Current Status (Running, Down, Maintenance)  
\- Environment (Optional: Prod / Dev )

**3.2 Application Details Page**  
Clicking on an application shall open a details page showing:  
\- Application Name  
\- Description  
\- Application URL (clickable)  
\- Demo Video URL (clickable)  
\- Login Credentials   
\- Current Status

**3.3 Application Redirection**  
Users shall be able to click on the application URL to open the respective application in a new browser tab.

**3.4 Demo Video Access**  
Users shall be able to access the demo video using the provided Drive URL. If no demo video is available, the system shall display 'Demo video not available'.

**3.5 Application Status Display**  
The system shall display the current status of each application. Status shall be derived from the application's Health Check API (which will be provided for each application) and shown in both the catalog and details page.

**3.6 Automated Health Check Polling**  
Each application shall have a Health Check API endpoint. The system shall poll the Health Check API once every 3 hours and update the status accordingly. If the API is unreachable or returns an error, the status shall be marked as Down.

**3.7 Manual Status Refresh**  
The system shall provide a Refresh Status button for each application. Clicking the button shall immediately invoke the Health Check API and update the status.

**3.8 Admin Management**  
Admin users shall be able to add, edit, and delete applications, update application URLs, demo video URLs, health check endpoints, and application status.

**3.9 Authentication** 

The system should support login-based access with admin and user roles.

**4\. Non-Functional Requirements**

**4.1 Usability**  
The application shall have a simple, clean, and intuitive user interface. It shall be responsive and usable on laptops and tablets.

**4.2 Performance**  
The application catalog page shall load within 3 seconds under normal conditions. Search, filter, and status refresh operations shall complete within 1 second.

**4.3 Availability**  
The application shall be available during business hours for sales demos. Demo videos shall be hosted externally.

**4.4 Security**  
Admin functionalities shall be restricted to authorized users. Application and demo video URLs shall not expose sensitive credentials.

**4.5 Maintainability**  
Application details, health check URLs, and demo video links shall be configurable without requiring code changes.

**4.6 Compatibility**  
The application shall work on modern web browsers including Chrome, Edge, and Firefox.

**5\. Assumptions**  
\- All applications expose a Health Check API  
\- Health Check APIs are reachable from the catalog application  
\- Application status is updated automatically every 3 hours and manually via refresh  
\- Demo videos are hosted externally (e.g., Google Drive)  
\- The application is intended for internal use

