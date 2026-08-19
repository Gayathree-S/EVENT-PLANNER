from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("maps", "0001_initial"),
    ]

    operations = [
        migrations.AddField(
            model_name="venue",
            name="description",
            field=models.TextField(blank=True, default=""),
        ),
    ]
