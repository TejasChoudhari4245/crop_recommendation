# recommender/admin.py
from django.contrib import admin
from .models import UserProfile, Predection, ContactMessage
import os

@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ['name', 'email', 'subject', 'has_attachment', 'is_read', 'is_replied', 'created_at']
    list_filter = ['is_read', 'is_replied', 'created_at', 'subject']
    search_fields = ['name', 'email', 'subject', 'message', 'phone']
    readonly_fields = ['created_at', 'updated_at', 'attachment_preview']
    list_editable = ['is_read', 'is_replied']
    date_hierarchy = 'created_at'
    
    fieldsets = (
        ('Sender Information', {
            'fields': ('name', 'email', 'phone')
        }),
        ('Message Details', {
            'fields': ('subject', 'message', 'attachment_preview')
        }),
        ('Status', {
            'fields': ('is_read', 'is_replied')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def attachment_preview(self, obj):
        if obj.attachment:
            filename = obj.get_attachment_filename()
            size = obj.attachment.size
            return f'📎 {filename} ({size // 1024} KB)'
        return "No attachment"
    attachment_preview.short_description = "Attachment"
    
    def has_attachment(self, obj):
        return obj.has_attachment()
    has_attachment.boolean = True
    has_attachment.short_description = "📎"

# Register other models
admin.site.register(UserProfile)
admin.site.register(Predection)