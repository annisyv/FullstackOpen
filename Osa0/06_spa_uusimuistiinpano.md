```mermaid
sequenceDiagram
    participant browser
    participant server

    Note right of browser: The browser executes the JavaScript code that adds the new note to the list and redraws the notes on the page

    browser->>server: POST https://studies.cs.helsinki.fi/exampleapp/new_note_spa
    Note right of browser: Payload (JSON): { "content": "new note", "date": "2026-12-03T15:53:49.000Z" }
    activate server
    server-->>browser: HTTP 201 Created {"message":"note created"}
    deactivate server

    Note left of server: Server saves the new note
```