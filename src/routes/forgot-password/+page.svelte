<script lang="ts">
  import PasswordForm from "#lib/components/PasswordForm.svelte";
  import PasswordScreen from "#lib/components/PasswordScreen.svelte";
</script>

<PasswordScreen title="Reset your password" intro="We'll email you a link to pick a new one.">
  <PasswordForm action="?/send" field="email" button="Email me a reset link" />
  <p class="mt-6 text-center">
    <a href="/login" class="link text-[17px] font-semibold">Back to sign in</a>
  </p>
</PasswordScreen>
