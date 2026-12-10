from django.contrib import admin
from .models import Chat
from .models import Chat_thread

# Register your models here.
admin.site.register(Chat)
admin.site.register(Chat_thread)
