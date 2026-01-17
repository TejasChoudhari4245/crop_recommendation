from django.db import models

from django.contrib.auth.models import User

class UserProfile(models.Model):
    user = models.OneToOneField(User,on_delete=models.CASCADE)
    phone= models.CharField(max_length=20)

    def __str__(self):
        return self.user.get_full_name() or self.user.username
    

class Predection(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='predections', 
                            null=True, blank=True)  # ADD null=True, blank=True
    N= models.FloatField()
    P= models.FloatField()
    K= models.FloatField()
    temperature =models.FloatField()
    humidity = models.FloatField()
    ph = models.FloatField()
    rainfall =models.FloatField()
    predicted_label =models.CharField(max_length=100)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering= ['-created_at']
    
    def __str__(self):
        if self.user:
            return f'{self.user.username} -> {self.predicted_label}'
        return f'Anonymous -> {self.predicted_label}'






# In models.py, add this:
class ContactMessage(models.Model):
    name = models.CharField(max_length=100)
    email = models.EmailField()
    phone = models.CharField(max_length=20, blank=True, null=True)
    subject = models.CharField(max_length=200)
    message = models.TextField()
    
    # For file attachments
    attachment = models.FileField(upload_to='contact_attachments/%Y/%m/%d/', blank=True, null=True)
    attachment_name = models.CharField(max_length=255, blank=True, null=True)
    
    # Status
    is_read = models.BooleanField(default=False)
    is_replied = models.BooleanField(default=False)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
        verbose_name = "Contact Message"
        verbose_name_plural = "Contact Messages"
    
    def __str__(self):
        return f"{self.name} - {self.subject}"
    
    def has_attachment(self):
        return bool(self.attachment)
    
    def get_attachment_filename(self):
        return self.attachment_name or (self.attachment.name.split('/')[-1] if self.attachment else None)