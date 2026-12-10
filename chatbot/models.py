from django.contrib.auth.models import User
from django.db import models
from django.utils import timezone
from django_hashids import HashidsField


# Create your models here.
class Chat_thread(models.Model):
    hashid = HashidsField(real_field_name="id")
    title = models.TextField(null=True, default="")
    last_summary = models.TextField(default="")
    created_at = models.DateTimeField(auto_now_add=True)
    last_used = models.DateTimeField(auto_now_add=True)
    user = models.ForeignKey(
        to=User,
        on_delete=models.CASCADE,
        related_name="threads",
        null=True,
        blank=True,
    )

    def __str__(self):
        return f"{self.title}"


class Chat(models.Model):
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="chats",
        null=True,
        blank=True,
    )
    thread = models.ForeignKey(
        Chat_thread,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
    )
    error = models.BooleanField(null=True, default=False)
    error_message = models.TextField(null=True, default="")
    prompt = models.TextField()
    response = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user}: {self.prompt}"
