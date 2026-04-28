describe('Mindomo - Stable Interview Grade Automation (FIXED)', () => {

  const username = 'domankarina04@gmail.com'
  const password = ''

  it('should login, create mind map, add nodes and validate safely', () => {

    cy.visit('https://www.mindomo.com/login')

    cy.get('#username', { timeout: 20000 })
      .should('be.visible')
      .clear()
      .type(username)

    cy.get('#password', { timeout: 20000 })
      .should('be.visible')
      .clear()
      .type(password, { log: false })

    cy.get('#login, button[type="submit"]')
      .contains(/log in/i)
      .click()

    cy.url().should('include', '/dashboard')

    cy.intercept('POST', '**/api/maps/**').as('mapApi')
    cy.intercept('POST', '**/api/maps/**/poll').as('poll')

    cy.visit('https://www.mindomo.com/dashboard/create')

    cy.contains('Blank mind map', { timeout: 20000 })
      .should('be.visible')
      .parents('[class*="map"], [class*="template"]')
      .first()
      .within(() => {
        cy.contains('Create').click({ force: true })
      })

    cy.url({ timeout: 30000 }).should('include', '/mindmap')

    cy.wait('@mapApi', { timeout: 30000 })

    cy.wait('@poll', { timeout: 30000 })

    cy.get('#mindomoLoader', { timeout: 30000 })
      .should('not.exist')

    cy.get('svg', { timeout: 30000 })
      .should('exist')

    cy.get('body').click(200, 200)

    cy.get('body').type('Central Topic{enter}')

    cy.get('body').type('{enter}')
    cy.get('body').type('Child Node 1{enter}')

    cy.get('body').type('{enter}')
    cy.get('body').type('Child Node 2{enter}')

    cy.get('body', { timeout: 20000 }).should($body => {
      const text = $body.text()

      expect(text).to.include('Central Topic')
      expect(text).to.include('Child Node 1')
      expect(text).to.include('Child Node 2')

      expect(text).to.not.match(/Connection lost|Connecting/i)
    })

  })

})
