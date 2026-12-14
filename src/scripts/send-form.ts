// Sends a website form to DCW's inbox (fansofdcw@gmail.com) through Web3Forms.
// The key comes from `formKey` in src/site.config.ts.
export const FORM_ENDPOINT = 'https://api.web3forms.com/submit';

export async function sendForm(form: HTMLFormElement, key: string, formName: string): Promise<{ ok: boolean; message: string }> {
  const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
  // Spam trap: bots fill the hidden field. Pretend it worked and send nothing.
  if (data.company_website) return { ok: true, message: 'sent' };
  delete data.company_website;
  const who = (data.name && data.name !== 'Diamond Club signup' ? data.name : '') || data.business || data.email || 'website visitor';
  const body = {
    ...data,
    access_key: key,
    subject: `DCW website: ${formName} from ${who}`,
    from_name: 'DCW Website',
    page: location.pathname,
  };
  try {
    const res = await fetch(FORM_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
    });
    const json = await res.json().catch(() => ({}));
    return { ok: res.ok && json.success !== false, message: json.message ?? '' };
  } catch {
    return { ok: false, message: 'network' };
  }
}
