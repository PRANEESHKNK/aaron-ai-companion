import threading
import customtkinter as ctk
import re
from core.ai_service import get_ai_response
from core.memory_service import extract_memories
from database.db import save_message, load_conversation
class SisMateApp(ctk.CTk):

    def __init__(self):
        super().__init__()

        self.conversation_history = load_conversation()
        self.is_waiting_for_reply = False

        # Window configuration
        self.title("Aaron - Your Personal AI Companion")
        self.geometry("1000x650")
        self.minsize(800, 550)

        # Appearance
        ctk.set_appearance_mode("dark")
        ctk.set_default_color_theme("blue")

        self.create_widgets()

    def create_widgets(self):

        self.configure(fg_color="#242424")

        # =========================
        # TOP BANNER
        # =========================
        banner = ctk.CTkFrame(
            self,
            height=120,
            corner_radius=0,
            fg_color="#302747"
        )
        banner.pack(fill="x", side="top")
        banner.pack_propagate(False)

        title_frame = ctk.CTkFrame(
            banner,
            fg_color="transparent"
        )
        title_frame.pack(pady=(15, 0))

        heading = ctk.CTkLabel(
            title_frame,
            text="YOU & ME",
            font=ctk.CTkFont(
                family="Segoe UI",
                size=36,
                weight="bold",
                slant="italic"
            ),
            text_color="#A78BFA"
        )
        heading.pack(side="left")

        emoji = ctk.CTkLabel(
            title_frame,
            text="✨",
            font=("Arial", 32),
            text_color="#FFD700"
        )
        emoji.pack(side="left", padx=8)

        description = ctk.CTkLabel(
            banner,
            text="Your personal AI companion",
            font=("Segoe UI", 14),
            text_color="#E5E1EF"
        )
        description.pack(pady=(2, 10))

        # =========================
        # MAIN CONTENT CONTAINER
        # =========================
        main_content = ctk.CTkFrame(
            self,
            fg_color="transparent"
        )
        main_content.pack(fill="both", expand=True)

        # =========================
        # LEFT SIDEBAR
        # =========================
        sidebar = ctk.CTkFrame(
            main_content,
            width=220,
            corner_radius=0,
            fg_color="#252536"
        )
        sidebar.pack(side="left", fill="y")
        sidebar.pack_propagate(False)

        menu_title = ctk.CTkLabel(
            sidebar,
            text="MENU",
            font=("Segoe UI", 18, "bold"),
            text_color="#A78BFA"
        )
        menu_title.pack(pady=25)

        # =========================
        # RIGHT CONTENT AREA
        # =========================
        self.content_area = ctk.CTkFrame(
            main_content,
            fg_color="#191923",
            corner_radius=0
        )
        self.content_area.pack(
            side="left",
            fill="both",
            expand=True,
            padx=15,
            pady=15
        )

        # =========================
        # NAVIGATION BUTTONS
        # =========================
        features = [
            "AI Chat",
            "Voice Assistant",
            "Book Recommendations",
            "My Memory",
            "Games & Quizzes",
            "Daily Planner"
        ]

        for feature in features:
            button = ctk.CTkButton(
                sidebar,
                text=feature,
                width=190,
                height=40,
                fg_color="transparent",
                hover_color="#40345C",
                text_color="#FFFFFF",
                anchor="w",
                command=lambda name=feature: self.show_page(name)
            )
            button.pack(padx=10, pady=7)

        # Initial screen
        self.show_page("Welcome")

    # =========================
    # PAGE NAVIGATION
    # =========================
    def show_page(self, page_name):

        for widget in self.content_area.winfo_children():
            widget.destroy()

        if page_name == "AI Chat":
            self.create_chat_page()
        else:
            page_title = ctk.CTkLabel(
                self.content_area,
                text=page_name,
                font=("Segoe UI", 28, "bold"),
                text_color="#A78BFA"
            )
            page_title.pack(pady=40)

    # =========================
    # CHAT PAGE
    # =========================
    def create_chat_page(self):

        chat_frame = ctk.CTkFrame(
            self.content_area,
            fg_color="transparent"
        )
        chat_frame.pack(
            fill="both",
            expand=True,
            padx=15,
            pady=15
        )

        # Chat header
        chat_header = ctk.CTkFrame(
            chat_frame,
            fg_color="#302747",
            corner_radius=12,
            height=65
        )
        chat_header.pack(fill="x", pady=(0, 12))
        chat_header.pack_propagate(False)

        header_label = ctk.CTkLabel(
            chat_header,
            text="✦  Aaron  |  Your AI Companion",
            font=("Segoe UI", 18, "bold"),
            text_color="#E9DDFB"
        )
        header_label.pack(side="left", padx=20, pady=15)

        # Scrollable chat history
        self.chat_messages = ctk.CTkScrollableFrame(
            chat_frame,
            fg_color="#191923",
            corner_radius=12
        )
        self.bind_all(
            "<MouseWheel>",
            self._on_mousewheel
        )
        self.chat_messages.pack(
            fill="both",
            expand=True,
            pady=(0, 5)
        )

        # Initial greeting appears only when this chat has no messages yet
        
        # Restore previous conversation
        if self.conversation_history:

            for message in self.conversation_history:
                self.add_message(
                    message["content"],
                    message["role"]
                )

        else:
            greeting = (
                "Hello! I'm Aaron. I'm happy you're here. ✨ "
                "What would you like to talk about today?"
            )

            self.add_message(greeting, "assistant")


        # Typing indicator (hidden until Aaron is generating a reply)
        self.typing_label = ctk.CTkLabel(
            chat_frame,
            text="Aaron is typing...",
            font=("Segoe UI", 12, "italic"),
            text_color="#C4B5FD",
            anchor="w"
        )

        # Message input area
        input_frame = ctk.CTkFrame(
            chat_frame,
            fg_color="#302747",
            corner_radius=15
        )
        input_frame.pack(fill="x")

        self.message_entry = ctk.CTkEntry(
            input_frame,
            placeholder_text="Write your message...",
            height=45,
            font=("Segoe UI", 14),
            fg_color="#242432",
            border_color="#514078",
            text_color="#FFFFFF"
        )
        self.message_entry.pack(
            side="left",
            fill="x",
            expand=True,
            padx=(10, 5),
            pady=10
        )

        # Pressing Enter sends the message
        self.message_entry.bind(
            "<Return>",
            lambda event: self.send_message()
        )

        # One Send button, stored as an instance attribute so it can be disabled
        self.send_button = ctk.CTkButton(
            input_frame,
            text="Send",
            width=85,
            height=40,
            fg_color="#8B72C7",
            hover_color="#A78BFA",
            command=self.send_message
        )
        self.send_button.pack(
            side="right",
            padx=10,
            pady=10
        )

        # Restore waiting state if the user navigated away during an API request
        if self.is_waiting_for_reply:
            self.send_button.configure(state="disabled")
            self.typing_label.pack(
                fill="x",
                padx=12,
                pady=(0, 5)
            )

    # =========================
    # DISPLAY A CHAT MESSAGE
    # =========================
    
    
    def add_message(self, message, sender):

        message_row = ctk.CTkFrame(
            self.chat_messages,
            fg_color="transparent"
        )
        message_row.pack(fill="x", padx=10, pady=8)

        if sender == "user":
            bubble_color = "#514078"
            alignment = "e"
        else:
            bubble_color = "#302747"
            alignment = "w"

        bubble = ctk.CTkFrame(
            message_row,
            fg_color=bubble_color,
            corner_radius=14
        )
        bubble.pack(anchor=alignment, padx=5)

        # Estimate wrapped lines before creating the textbox
        estimated_lines = sum(
            max(1, (len(line) + 54) // 55)
            for line in message.split("\n")
        )

        textbox_height = max(45, estimated_lines * 22 + 20)

        message_text = ctk.CTkTextbox(
            bubble,
            width=480,
            height=textbox_height,
            fg_color=bubble_color,
            text_color="#FFFFFF",
            font=("Segoe UI", 14),
            wrap="word",
            border_width=0,
            corner_radius=0,
            activate_scrollbars=False
        )

        text_widget = message_text._textbox

        # Markdown styles
        text_widget.tag_configure(
            "bold",
            font=("Segoe UI", 14, "bold")
        )

        text_widget.tag_configure(
            "italic",
            font=("Segoe UI", 14, "italic")
        )

        # Insert formatted message
        for line in message.split("\n"):

            if line.startswith("- "):
                line = "• " + line[2:]

            pattern = r"\*\*(.+?)\*\*|\*(.+?)\*"
            position = 0

            for match in re.finditer(pattern, line):

                message_text.insert(
                    "end",
                    line[position:match.start()]
                )

                if match.group(1):
                    message_text.insert(
                        "end",
                        match.group(1),
                        "bold"
                    )

                elif match.group(2):
                    message_text.insert(
                        "end",
                        match.group(2),
                        "italic"
                    )

                position = match.end()

            message_text.insert(
                "end",
                line[position:] + "\n"
            )

        # Make textbox read-only
        message_text.configure(state="disabled")

        message_text.pack(
            padx=12,
            pady=10
        )

        # Scroll to latest message
        self.after_idle(
            lambda: self.chat_messages._parent_canvas.yview_moveto(1.0)
        )

    # =========================
    # SEND A MESSAGE
    # =========================
    def send_message(self):

        # Prevent sending another message while Aaron is responding
        if self.is_waiting_for_reply:
            return

        user_message = self.message_entry.get().strip()

        if not user_message:
            return

        self.add_message(user_message, "user")
        self.message_entry.delete(0, "end")

        self.conversation_history.append({
            "role": "user",
            "content": user_message
        })
        save_message("user", user_message)

        self.is_waiting_for_reply = True
        self.send_button.configure(state="disabled")
        self.typing_label.pack(
            fill="x",
            padx=12,
            pady=(0, 5)
        )

        # Pass a snapshot so the worker uses a stable conversation history
        messages_for_request = list(self.conversation_history)

        thread = threading.Thread(
            target=self.get_ai_reply,
            args=(messages_for_request, user_message),
            daemon=True
        )
        thread.start()

    # =========================
    # BACKGROUND AI REQUEST
    # =========================
    
    def get_ai_reply(self, messages, user_message):

        try:
            # Get Aaron's AI response
            ai_reply = get_ai_response(messages)

            # Display the reply without waiting for memory extraction
            self.after(
                0,
                lambda reply=ai_reply: self.display_ai_reply(reply)
            )

        except Exception as error:

            self.after(
                0,
                lambda err=error: self.display_ai_reply(
                    f"Sorry, something went wrong: {err}"
                )
            )

            return

        # Extract memories in the background
        try:
            extract_memories(user_message)

            print("Memory extraction completed.")

        except Exception as error:
            print("Memory extraction failed:", error)


    # =========================
    # DISPLAY AI RESPONSE
    # =========================
    def display_ai_reply(self, reply):

        self.conversation_history.append({
            "role": "assistant",
            "content": reply
        })
        save_message("assistant", reply)

        self.is_waiting_for_reply = False

        # The user may have navigated away while Aaron was responding
        if hasattr(self, "typing_label") and self.typing_label.winfo_exists():
            self.typing_label.pack_forget()

        if hasattr(self, "send_button") and self.send_button.winfo_exists():
            self.send_button.configure(state="normal")

        if hasattr(self, "chat_messages") and self.chat_messages.winfo_exists():
            self.add_message(reply, "assistant")

    def _on_mousewheel(self, event):

        # Check whether the mouse is currently over the chat area
        widget = self.winfo_containing(event.x_root, event.y_root)

        while widget is not None:

            if widget == self.chat_messages:
                delta = event.delta

                # Support both mouse wheels and touchpads
                scroll_amount = -8 if delta > 0 else 8


                self.chat_messages._parent_canvas.yview_scroll(
                    scroll_amount,
                    "units"
                )
                return

            widget = widget.master


# =========================
# APPLICATION ENTRY POINT
# =========================
if __name__ == "__main__":
    app = SisMateApp()
    app.mainloop()
