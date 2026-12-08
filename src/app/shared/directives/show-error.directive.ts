import { Directive, DoCheck, ElementRef, Renderer2, inject } from '@angular/core';
import { NgControl } from '@angular/forms';

/**
 * Directive appliquée sur un champ de formulaire pour mettre en évidence
 * visuellement les erreurs lorsque le contrôle est invalide et touché/modifié.
 */
@Directive({
  selector: '[appShowError]',
  standalone: true,
})
export class ShowErrorDirective implements DoCheck {
  private readonly el = inject(ElementRef<HTMLElement>);
  private readonly renderer = inject(Renderer2);
  private readonly ngControl = inject(NgControl, { optional: true, self: true });

  ngDoCheck(): void {
    const control = this.ngControl?.control;
    if (!control) return;

    const showError = !!(control.invalid && (control.touched || control.dirty));
    const nativeEl = this.el.nativeElement;

    if (showError) {
      this.renderer.addClass(nativeEl, 'border-rose-400');
      this.renderer.addClass(nativeEl, 'bg-rose-50/20');
      this.renderer.removeClass(nativeEl, 'border-slate-300');
    } else {
      this.renderer.removeClass(nativeEl, 'border-rose-400');
      this.renderer.removeClass(nativeEl, 'bg-rose-50/20');
      this.renderer.addClass(nativeEl, 'border-slate-300');
    }
  }
}
